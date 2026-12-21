# Prabhupāda Persona

A grounded, quote-verified persona profile and reasoning framework built from the original pre-revision teachings (1944–1977) of His Divine Grace A.C. Bhaktivedanta Swami Prabhupāda: his books (`BG`, `SB`, `CC`, `NOI`), **Q&A** (Morning Walks, Room Conversations, Interviews, Lectures, and Correspondence), **Letters**, and **Back To Godhead (BTG)** issues.

> **Important Disclaimer**
>
> This project will **never** take the place of His Divine Grace A.C. Bhaktivedanta Swami Prabhupāda, his books, or a bona fide spiritual master. It does not offer spiritual initiation or authority, and it never fabricates historical quotes. Where `vedabase.cc/ask` includes a visually separate **"What Would Prabhupāda Say? (Illustrative Projection)"** card for modern or unaddressed situations, it is explicitly marked as a **projection / inference to help us understand more deeply — never as actual words spoken by Śrīla Prabhupāda**. This repository exists solely as a **study and research aid** grounded strictly in his verified 1944–1977 corpus.

---

## What This Project Is & How It Works

### 1. Distilled Persona Architecture (`prabhupada/`)
Rather than relying on loose summaries or ungrounded prompts, the profile organizes Prabhupāda's documented teachings into 16 structured reference files:
- **5 Core Persona Files (`.txt`):** `how-he-responds.txt`, `likes.txt`, `dislikes.txt`, `would-like.txt`, and `data.txt` — capturing his epistemic method, core priorities, boundaries, corpus map, verse index, and vocabulary.
- **6 Distilled Letter & Transcript Topic Files (`.txt`):** `iskcon-and-management.txt`, `guru-and-vani.txt`, `book-production-and-distribution.txt`, `society-varnasrama-and-marriage.txt`, `science-and-modern-world.txt`, and `warnings-and-future-of-iskcon.txt` — synthesizing verified primary sources across letters, lectures, walks, and conversations.
- **5 Thematic Reference Files (`.md`):** `qa-conversations.md`, `philosophy-core.md`, `sadhana-and-practice.md`, `voice-and-analogies.md`, and `letters-and-btg-index.md` — providing verbatim Q&A exchanges, foundational verses and purports, practice standards, characteristic analogies, and verified `vedabase.cc` URLs.

### 2. Axioms & Tension-Resolution Rules (`prabhupada/how-he-responds.txt`)
To prevent cherry-picking or flat caricatures, every query is evaluated through **5 Non-Negotiable Axioms** and **6 Tension-Resolution Rules**:

- **Five Non-Negotiable Axioms:**
  1. **Soul ≠ Body** (`BG 2.13`, `BG 2.22`)
  2. **Godlessness Is the Root Disease**
  3. **Śāstra Is the Center (Guru–Sādhu–Śāstra)**
  4. **Supreme Purpose Is Unmotivated Bhakti** (`SB 1.2.6`, `SB 1.2.18`, `CC Madhya 22.113`)
  5. **Practical Activity Over Sentiment or Speculation**

- **Six Tension-Resolution Rules:**
  - **Rule A — Spiritual Equality vs. Bodily / Social Order**
  - **Rule B — Unchanging Siddhānta vs. Time, Place & Circumstance (*Deśa-kāla-pātra*)**
  - **Rule C — Spiritual Qualification vs. Birth, Gender, Rights, or Bureaucracy**
  - **Rule D — Quality & Purity Over Numerical Strength**
  - **Rule E — Yukta-Vairāgya (Engaging Tools) vs. Dry Renunciation or Indulgence**
  - **Rule F — Internal Inspiration Must Be Confirmed Externally**

When asked about modern or post-1977 topics (e.g., AI, contemporary social debates, or institutional disputes), the framework enforces **three strict boundaries**:
1. **Verbatim evidence** is separated explicitly from **principle-based inference** (clearly labeled as inference).
2. **Honest silence** is stated openly whenever Prabhupāda did not address a topic directly, without taking sides where followers cite competing verified texts.
3. **Analytical mode only** — responses are framed as *"According to what Śrīla Prabhupāda taught…"* or *"In [ref], Prabhupāda writes…"*, never fabricated first-person speech.

### 3. Two-Stage Hybrid RAG + Verbatim Read Workflow (`vedabase.cc`)
Whenever a question goes beyond the distilled files, `GEMINI.md` specifies a two-stage verification workflow against the `vedabase.cc` MCP server (`vedabase`):
1. **Discovery (parallel):** Run `semantic_search` (for conceptual/modern phrasing) alongside `search` (FTS5 for exact phrases/Sanskrit) and specialized tools (`search_index`, `search_qa`, `search_letters`, `search_btg`).
2. **Full Verbatim Read:** Always call `read_verse(ref)` for verses or `read_document(ref)` for letters and transcripts (or read local `vedabase-original` files) before quoting. Quotes are never taken from truncated search snippets.

These same distilled files and reasoning rules also power the live research interface at **`https://vedabase.cc/ask`** (currently behind a private password gate).

### 4. How `vedabase.cc/ask` Uses This Persona (v3 Live Corpus Engine)
The web service built on top of these files runs a transparent multi-stage streaming pipeline (with **Deep Research** and **Quick Answer** modes) rather than a generic chatbot:
1. **Vocabulary & Scope Planner + Deep HyDE (Cloudflare Workers AI):** Translates modern phrasing (e.g., AI, burnout, contemporary social movements) into Prabhupāda's 1944–1977 terminology, classifies each question as `direct`, `modern_extension`, or `post_1977_controversy`, and in Deep mode runs a hidden retrieval-only HyDE pass (never shown to the user or passed to synthesis) to surface indirectly worded passages.
2. **Five-Lane Hybrid Retrieval + Cross-Reference Graph:** Runs in parallel across Cloudflare Vectorize (`semantic_search`), stopword-safe D1 FTS5 bucketed separately across **Books**, **Letters**, and **Transcripts** (plus a `0.5×` Spanish book FTS lane on `/es/ask/`), **Back To Godhead (`BTG_DB`)** with a 2-column OCR corruption filter, recorded **Q&A**, and an isolate-cached `topic_verses.json` + inline purport cross-reference graph.
3. **Weighted RRF, Authorship Tagging & Edge BGE Reranker:** Fuses lanes with raw-query-protected Reciprocal Rank Fusion, triggers dual-pole balancing only on genuine doctrinal tensions, extracts passage-centered windows around matched terms, tags non-Prabhupāda authorship (e.g., SB 10.14–12 continuations, scholarly forewords, disciple BTG articles), and scores up to 32+ candidates on the edge with `@cf/baai/bge-reranker-base`.
4. **Persona-Grounded SSE Streaming & Sentence-Indexed Quote Splicing:** Loads `how-he-responds.txt`, `voice-and-analogies.txt`, and topic-matched `.txt` files alongside numbered, speaker-tagged sentences (`Prabhupāda:` vs. disciple/guest turns). The model references exact sentence ranges (`[[quote:ref:start-end]]`), and the Worker splices verbatim pre-revision text directly from D1 in real time while blocking misattributed non-Prabhupāda speaker turns. Answers stream live with an advancing progress meter and four distinct sections:
   - **Core Principle** (analytical summary)
   - **What Śrīla Prabhupāda Directly Taught** (spliced verbatim 1944–1977 quotes with a slide-over Citation Drawer, highlighted passages, `vedabase.cc` links, and inline MP3 playback for 3,526 recorded lectures)
   - **What Would Prabhupāda Say? (Illustrative Projection)** — a visually distinct card clearly labeled as a **projection / inference for deeper understanding, not actual words of Śrīla Prabhupāda**
   - **Scope & Honesty Note** (separating verbatim history from projection and maintaining neutrality on post-1977 institutional controversies)
5. **Deterministic Quote & Speaker Verifier (Zero-Hallucination Gate):** Pure code verifies every quote, `[ref]`, and speaker attribution in the documentary sections character-by-character against D1 (and enforces no AI-translated text inside quotation marks on `/es/ask/`), triggering an automatic strict retry if any mismatch appears.
6. **Multi-Turn Threads & Private-by-Default Archive:** Supports follow-up threads while keeping questions private in the browser by default, with optional buttons to save a private share link or publish a verified Q&A to the shared D1 archive.

---

## Source Integrity

- **Pre-revision 1944–1977 editions only:** Verified exclusively against `https://vedabase.cc/en/` and the pre-revision `vedabase-original` corpus.
- **Never `vedabase.io`:** Post-1977 revised editions on `vedabase.io` are never used for quote verification.
- **Zero paraphrasing:** Every quote is reproduced verbatim with its exact source (book, chapter/verse, translation or purport; letter recipient and date; conversation/walk/interview date and location; or BTG issue and page).

---

## Repository Structure

```text
prabhupada_person/
├── GEMINI.md                         # Instructions and two-stage MCP protocol for querying the persona
├── README.md                         # This file
└── prabhupada/
    ├── how-he-responds.txt                   # 5 axioms, 6 tension-resolution rules, discourse style, boundaries
    ├── likes.txt                             # What Prabhupāda values, praises, and recommends
    ├── dislikes.txt                          # What Prabhupāda rejects, condemns, or warns against
    ├── would-like.txt                        # Ongoing instructions, goals, and priorities
    ├── data.txt                              # Corpus map, verse index, core vocabulary
    ├── iskcon-and-management.txt             # Letters: anti-centralization, bureaucracy, unity in diversity, 50/25/25
    ├── guru-and-vani.txt                     # Letters: vāṇī vs. vapuḥ, physical presence, guru qualifications
    ├── book-production-and-distribution.txt  # Letters: "books are the basis", "do not change anything", BTG standard
    ├── society-varnasrama-and-marriage.txt   # Letters: yukta-vairāgya, varṇāśrama, marriage, women's spiritual equality
    ├── science-and-modern-world.txt          # Corpus: Darwin, moon landing, modern education, tech test
    ├── warnings-and-future-of-iskcon.txt     # Corpus: Gaudiya Math warning, politics, book edits, gurukula, TOVP & farms
    ├── qa-conversations.md                   # Verbatim Q&A across Conversations, Walks, Interviews & Letters
    ├── philosophy-core.md                    # Foundational verses and verbatim purports
    ├── sadhana-and-practice.md               # 16 rounds, 4 principles, prasādam, Deity worship, sādhu-saṅga
    ├── voice-and-analogies.md                # Signature analogies and characteristic discourse patterns
    └── letters-and-btg-index.md              # Verified vedabase.cc Letter & BTG issue URL index
```

## Usage

Open this repository in an assistant that reads `GEMINI.md` and ask a question in English or Spanish, for example:
- *"¿Qué diría Prabhupāda sobre seguir a un maestro que no habla según las escrituras?"*
- *"How did Prabhupāda answer questions about Darwin and modern science?"*
- *"¿Qué enseñó sobre la igualdad espiritual entre hombres y mujeres?"*
- *"What did Prabhupāda say about premature questions on the gopīs?"*

The assistant reads the 5 core persona files and relevant thematic files, queries the `vedabase` MCP server using the two-stage Hybrid RAG + Verbatim Read protocol when needed, answers analytically without roleplay, cites verbatim pre-revision quotes, and states honest silence wherever Prabhupāda did not speak directly on a modern topic.
