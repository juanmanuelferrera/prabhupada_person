#!/usr/bin/env node
/**
 * Local zero-dependency HTTP + SSE bridge for Prabhupāda Persona Studio.
 * Runs `agy` inside this repository so GEMINI.md, all 16 prabhupada/ files,
 * and the `vedabase` MCP server are used natively with full reasoning quality.
 *
 * Usage:
 *   node gui/server.mjs
 *   PORT=4321 node gui/server.mjs
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const HTML_PATH = path.join(__dirname, 'index.html');
const DATA_PATH = path.join(__dirname, 'saved-sessions.json');
const PORT = Number(process.env.PORT || 4321);
const HOST = '127.0.0.1';
const AGY_BIN = process.env.AGY_BIN || 'agy';

const SYSTEM_GUARD = [
  'Follow GEMINI.md strictly for this repository.',
  'Read the relevant files in prabhupada/ (including voice-and-analogies.md) and use the vedabase MCP server (two-stage discovery + full read_verse/read_document) whenever needed.',
  'Never paraphrase a quote; cite exact pre-revision vedabase.cc sources (never vedabase.io).',
  'Keep the documentary analysis strictly analytical and faithful, handling silence on modern/post-1977 topics honestly.',
  'Answer in the same language the user writes in.',
  'REQUIRED OUTPUT ORDER: ALWAYS open your answer FIRST with a clearly separated section titled "### What Prabhupāda Would Answer in His Own Words (Illustrative Projection)" (or in Spanish: "### Qué respondería Prabhupāda con sus propias palabras (Proyección ilustrativa)"). ONLY inside that opening projection section, speak directly in first person ("I", "you") in Śrīla Prabhupāda\'s economical, direct Morning Walk / Room Conversation voice (90-160 words) drawing on his authentic analogies from prabhupada/voice-and-analogies.md and strictly consistent with his verified teachings — never fabricating Sanskrit verses, dates, or historical quotes. IMMEDIATELY AFTER that opening section, provide the analytical documentary sections ("### Core Principle & Reasoning", "### Verified Teachings & Verbatim Quotes", and "### Scope & Honesty Note" — or Spanish equivalents) with exact pre-revision vedabase.cc quotes and sources.',
  'IMPORTANT: This is a read-only study query from the local GUI. Do NOT create, edit, or delete any files and do NOT run shell commands.',
].join(' ');

function readStore() {
  try {
    if (!fs.existsSync(DATA_PATH)) return { threads: [] };
    const raw = fs.readFileSync(DATA_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed?.threads) ? parsed : { threads: [] };
  } catch {
    return { threads: [] };
  }
}

function writeStore(store) {
  const tmp = `${DATA_PATH}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmp, DATA_PATH);
}

function genId(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${crypto.randomBytes(4).toString('hex')}`;
}

function json(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readBody(req, maxBytes = 256 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > maxBytes) {
        reject(new Error('Request body too large'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function getAncestorChain(thread, parentNodeId) {
  const byId = new Map((thread.nodes || []).map((n) => [n.id, n]));
  const chain = [];
  let cur = byId.get(parentNodeId);
  const seen = new Set();
  while (cur && !seen.has(cur.id)) {
    seen.add(cur.id);
    chain.unshift(cur);
    cur = cur.parentId ? byId.get(cur.parentId) : null;
  }
  return chain;
}

function formatToolStep(step) {
  const name = step?.tool_name || step?.tool_info?.name || 'tool';
  const params = step?.tool_info?.parameters || {};

  if (name === 'read_file' || name === 'view_file') {
    const p = String(params.Path || params.AbsolutePath || '');
    const rel = p.startsWith(REPO_ROOT) ? p.slice(REPO_ROOT.length + 1) : path.basename(p || 'file');
    return { tool: name, summary: `Reading ${rel}` };
  }
  if (name === 'call_mcp_tool') {
    const srv = params.ServerName || 'mcp';
    const tn = params.ToolName || 'call';
    const args = params.Arguments || {};
    const detail = args.query || args.ref || args.verse || args.book || args.path || '';
    const shortDetail = detail ? `("${String(detail).slice(0, 60)}")` : '';
    return { tool: `${srv}:${tn}`, summary: `Vedabase MCP: ${tn}${shortDetail}` };
  }
  if (name === 'grep_search' || name === 'find_by_name') {
    const q = params.Query || params.Pattern || '';
    return { tool: name, summary: `Searching "${String(q).slice(0, 50)}"` };
  }
  return { tool: name, summary: `Running ${name}` };
}

function buildBranchPrompt(ancestors, subQuestion) {
  const historyBlocks = ancestors.map((n, i) => {
    const ans = String(n.answer || '');
    const trimmed = ans.length > 2600 ? `${ans.slice(0, 2600)}\n[...truncated for context...]` : ans;
    return `--- Turn ${i + 1} ---\nQuestion: ${n.question}\n\nAnswer:\n${trimmed}`;
  }).join('\n\n');

  return [
    SYSTEM_GUARD,
    '',
    'The user is asking a follow-up sub-question branching from the study thread below. Build directly on this context, and consult prabhupada/ files or vedabase MCP for any new references needed.',
    '',
    historyBlocks,
    '',
    `--- New Sub-Question ---`,
    subQuestion,
  ].join('\n');
}

function exportThreadMarkdown(thread) {
  const childrenByParent = new Map();
  for (const n of thread.nodes || []) {
    const key = n.parentId || '__root__';
    if (!childrenByParent.has(key)) childrenByParent.set(key, []);
    childrenByParent.get(key).push(n);
  }

  const lines = [
    `# ${thread.title}`,
    '',
    `> Saved from Prabhupāda Persona Local Studio · ${thread.createdAt}`,
    '',
  ];

  function walk(parentKey, depth) {
    const list = childrenByParent.get(parentKey) || [];
    for (const node of list) {
      const heading = '#'.repeat(Math.min(6, depth + 2));
      const prefix = depth === 0 ? 'Question' : `Sub-question (level ${depth})`;
      lines.push(`${heading} ${prefix}: ${node.question}`);
      lines.push('');
      lines.push(String(node.answer || '').trim());
      lines.push('');
      if (Array.isArray(node.trace) && node.trace.length > 0) {
        lines.push(`*Research trace (${node.trace.length} steps): ${node.trace.map((t) => t.summary).join(' · ')}*`);
        lines.push('');
      }
      lines.push('---');
      lines.push('');
      walk(node.id, depth + 1);
    }
  }

  walk('__root__', 0);
  return lines.join('\n');
}

function sendSse(res, event, data) {
  if (res.writableEnded || res.destroyed) return;
  res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

function handleAsk(req, res) {
  readBody(req)
    .then((raw) => {
      let body;
      try {
        body = JSON.parse(raw || '{}');
      } catch {
        return json(res, 400, { error: 'Invalid JSON body' });
      }

      const question = String(body.question || '').trim();
      if (!question) return json(res, 400, { error: 'Question is required' });

      const threadId = body.threadId ? String(body.threadId) : null;
      const parentNodeId = body.parentNodeId ? String(body.parentNodeId) : null;
      const effort = ['low', 'medium', 'high'].includes(body.effort) ? body.effort : 'medium';

      const store = readStore();
      let thread = threadId ? store.threads.find((t) => t.id === threadId) : null;
      if (threadId && !thread) return json(res, 404, { error: 'Thread not found' });

      let parentNode = null;
      let resumeConvId = null;
      let promptToSend = `${SYSTEM_GUARD}\n\nUser question:\n${question}`;

      if (thread && parentNodeId) {
        parentNode = (thread.nodes || []).find((n) => n.id === parentNodeId);
        if (!parentNode) return json(res, 404, { error: 'Parent node not found' });

        const existingChildren = (thread.nodes || []).filter((n) => n.parentId === parentNode.id);
        if (parentNode.conversationId && existingChildren.length === 0) {
          // Linear continuation: reuse exact agy conversation for native memory + prompt cache
          resumeConvId = parentNode.conversationId;
          promptToSend = question;
        } else {
          // Branching sub-question: fresh agy run seeded with ancestor chain so siblings stay isolated
          const ancestors = getAncestorChain(thread, parentNode.id);
          promptToSend = buildBranchPrompt(ancestors, question);
        }
      }

      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
      });

      const args = [
        '--output-format', 'stream-json',
        '--disable-slash-commands',
        '--dangerously-skip-permissions',
        '--effort', effort,
      ];
      if (resumeConvId) {
        args.push('-r', resumeConvId);
      }
      args.push('-p', promptToSend);

      sendSse(res, 'status', {
        phase: 'starting',
        label: resumeConvId ? 'Continuing conversation with agy…' : 'Starting agy in prabhupada_person…',
        resumed: Boolean(resumeConvId),
      });

      const startedAt = Date.now();
      const child = spawn(AGY_BIN, args, {
        cwd: REPO_ROOT,
        env: { ...process.env },
        stdio: ['ignore', 'pipe', 'pipe'],
      });

      let conversationId = resumeConvId || null;
      let stdoutBuf = '';
      let stderrBuf = '';
      let activeResponseStep = null;
      let streamedText = '';
      let finalResponse = '';
      let durationSec = null;
      let usage = null;
      const trace = [];
      const seenTools = new Set();
      let finished = false;

      const heartbeat = setInterval(() => {
        sendSse(res, 'ping', { elapsedSec: Number(((Date.now() - startedAt) / 1000).toFixed(1)) });
      }, 2000);

      function cleanup() {
        clearInterval(heartbeat);
      }

      req.on('close', () => {
        if (!finished && !child.killed) {
          child.kill('SIGTERM');
          setTimeout(() => {
            if (!child.killed) child.kill('SIGKILL');
          }, 1500);
        }
        cleanup();
      });

      function processLine(line) {
        const trimmed = line.trim();
        if (!trimmed) return;
        let obj;
        try {
          obj = JSON.parse(trimmed);
        } catch {
          return;
        }

        if (obj.event === 'init') {
          if (obj.conversation_id) conversationId = obj.conversation_id;
          sendSse(res, 'status', {
            phase: 'thinking',
            label: 'Reading persona & researching corpus…',
            conversationId,
          });
          return;
        }

        if (obj.event === 'step_update' && obj.step_update) {
          const su = obj.step_update;
          if (su.conversation_id) conversationId = su.conversation_id;

          if (su.step_type === 'tool') {
            const formatted = formatToolStep(su);
            const dedupeKey = `${su.step_index}:${formatted.summary}`;
            if (!seenTools.has(dedupeKey)) {
              seenTools.add(dedupeKey);
              trace.push(formatted);
              sendSse(res, 'tool', {
                stepIndex: su.step_index,
                state: su.state,
                ...formatted,
                count: trace.length,
              });
            }
            return;
          }

          if (su.step_type === 'agent_response') {
            if (typeof su.text_delta === 'string' && su.text_delta.length > 0) {
              if (activeResponseStep !== su.step_index) {
                activeResponseStep = su.step_index;
                streamedText = '';
                sendSse(res, 'reset_stream', { stepIndex: su.step_index });
              }
              streamedText += su.text_delta;
              sendSse(res, 'delta', { text: su.text_delta });
            }
            return;
          }
        }

        if (obj.event === 'result' && obj.result) {
          const r = obj.result;
          if (r.conversation_id) conversationId = r.conversation_id;
          if (typeof r.response === 'string') finalResponse = r.response;
          if (typeof r.duration_seconds === 'number') durationSec = Number(r.duration_seconds.toFixed(1));
          if (r.usage) usage = r.usage;
        }
      }

      child.stdout.on('data', (chunk) => {
        stdoutBuf += chunk.toString('utf8');
        let nl;
        while ((nl = stdoutBuf.indexOf('\n')) !== -1) {
          const line = stdoutBuf.slice(0, nl);
          stdoutBuf = stdoutBuf.slice(nl + 1);
          processLine(line);
        }
      });

      child.stderr.on('data', (chunk) => {
        stderrBuf += chunk.toString('utf8');
      });

      child.on('error', (err) => {
        finished = true;
        cleanup();
        sendSse(res, 'error', { error: `Failed to start agy: ${err.message}` });
        res.end();
      });

      child.on('close', (code) => {
        finished = true;
        cleanup();
        if (stdoutBuf.trim()) processLine(stdoutBuf);

        const answer = (finalResponse || streamedText || '').trim();
        if (code !== 0 && !answer) {
          sendSse(res, 'error', {
            error: (stderrBuf || `agy exited with code ${code}`).trim().slice(0, 600),
          });
          res.end();
          return;
        }

        const now = new Date().toISOString();
        const elapsed = durationSec ?? Number(((Date.now() - startedAt) / 1000).toFixed(1));
        const node = {
          id: genId('n'),
          parentId: parentNode ? parentNode.id : null,
          question,
          answer: answer || '(Empty response)',
          conversationId,
          effort,
          resumed: Boolean(resumeConvId),
          durationSec: elapsed,
          trace,
          usage: usage ? {
            input: usage.input_tokens || 0,
            output: usage.output_tokens || 0,
            cached: usage.cache_read_tokens || 0,
          } : null,
          createdAt: now,
        };

        const latestStore = readStore();
        let targetThread = threadId ? latestStore.threads.find((t) => t.id === threadId) : null;
        if (!targetThread) {
          targetThread = {
            id: genId('t'),
            title: question.length > 90 ? `${question.slice(0, 87)}…` : question,
            starred: false,
            createdAt: now,
            updatedAt: now,
            nodes: [node],
          };
          latestStore.threads.unshift(targetThread);
        } else {
          targetThread.nodes.push(node);
          targetThread.updatedAt = now;
        }
        writeStore(latestStore);

        sendSse(res, 'done', { thread: targetThread, node });
        res.end();
      });
    })
    .catch((err) => {
      if (!res.headersSent) json(res, 400, { error: err.message });
    });
}

function deleteNodeAndDescendants(thread, nodeId) {
  const toDelete = new Set([nodeId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const n of thread.nodes || []) {
      if (n.parentId && toDelete.has(n.parentId) && !toDelete.has(n.id)) {
        toDelete.add(n.id);
        changed = true;
      }
    }
  }
  thread.nodes = (thread.nodes || []).filter((n) => !toDelete.has(n.id));
  return toDelete.size;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${HOST}:${PORT}`);
  const pathname = url.pathname;

  if (req.method === 'GET' && pathname === '/') {
    try {
      const html = fs.readFileSync(HTML_PATH, 'utf8');
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end(html);
    } catch (e) {
      json(res, 500, { error: e.message });
    }
    return;
  }

  if (req.method === 'GET' && pathname === '/api/health') {
    return json(res, 200, { ok: true, cwd: REPO_ROOT, agyBin: AGY_BIN, dataPath: DATA_PATH });
  }

  if (req.method === 'GET' && pathname === '/api/sessions') {
    const store = readStore();
    store.threads.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
    return json(res, 200, store);
  }

  if (req.method === 'GET' && pathname === '/api/sessions/export-all') {
    const store = readStore();
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': 'attachment; filename="prabhupada-studio-backup.json"',
    });
    res.end(JSON.stringify(store, null, 2));
    return;
  }

  if (req.method === 'POST' && pathname === '/api/ask') {
    return handleAsk(req, res);
  }

  const starMatch = pathname.match(/^\/api\/sessions\/([^/]+)\/star$/);
  if (req.method === 'POST' && starMatch) {
    const id = decodeURIComponent(starMatch[1]);
    const store = readStore();
    const thread = store.threads.find((t) => t.id === id);
    if (!thread) return json(res, 404, { error: 'Thread not found' });
    thread.starred = !thread.starred;
    writeStore(store);
    return json(res, 200, { thread });
  }

  const exportMatch = pathname.match(/^\/api\/sessions\/([^/]+)\/export$/);
  if (req.method === 'GET' && exportMatch) {
    const id = decodeURIComponent(exportMatch[1]);
    const store = readStore();
    const thread = store.threads.find((t) => t.id === id);
    if (!thread) return json(res, 404, { error: 'Thread not found' });
    const slug = String(thread.title || 'study')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 50) || 'study';
    res.writeHead(200, {
      'Content-Type': 'text/markdown; charset=utf-8',
      'Content-Disposition': `attachment; filename="${slug}.md"`,
    });
    res.end(exportThreadMarkdown(thread));
    return;
  }

  const delNodeMatch = pathname.match(/^\/api\/sessions\/([^/]+)\/nodes\/([^/]+)$/);
  if (req.method === 'DELETE' && delNodeMatch) {
    const tid = decodeURIComponent(delNodeMatch[1]);
    const nid = decodeURIComponent(delNodeMatch[2]);
    const store = readStore();
    const idx = store.threads.findIndex((t) => t.id === tid);
    if (idx === -1) return json(res, 404, { error: 'Thread not found' });
    const thread = store.threads[idx];
    const target = (thread.nodes || []).find((n) => n.id === nid);
    if (!target) return json(res, 404, { error: 'Node not found' });
    if (!target.parentId) {
      store.threads.splice(idx, 1);
      writeStore(store);
      return json(res, 200, { deletedThread: true });
    }
    const removed = deleteNodeAndDescendants(thread, nid);
    thread.updatedAt = new Date().toISOString();
    writeStore(store);
    return json(res, 200, { thread, removed });
  }

  const delThreadMatch = pathname.match(/^\/api\/sessions\/([^/]+)$/);
  if (req.method === 'DELETE' && delThreadMatch) {
    const id = decodeURIComponent(delThreadMatch[1]);
    const store = readStore();
    const before = store.threads.length;
    store.threads = store.threads.filter((t) => t.id !== id);
    if (store.threads.length === before) return json(res, 404, { error: 'Thread not found' });
    writeStore(store);
    return json(res, 200, { deleted: true });
  }

  json(res, 404, { error: 'Not found' });
});

server.listen(PORT, HOST, () => {
  console.log(`Prabhupāda Persona Local Studio running at http://${HOST}:${PORT}`);
  console.log(`Workspace: ${REPO_ROOT}`);
  console.log(`Saved sessions: ${DATA_PATH}`);
});
