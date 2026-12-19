# Instructions for Querying the Prabhupāda Persona

When the user asks a question in this repository:

1. **Read the core persona files first:**
   - `prabhupada/how-he-responds.txt`
   - `prabhupada/likes.txt`
   - `prabhupada/dislikes.txt`
   - `prabhupada/would-like.txt`
   - `prabhupada/data.txt`
2. **Consult the relevant distilled topic files based on the question:**
   - `prabhupada/iskcon-and-management.txt` — Anti-centralization, bureaucracy, unity in diversity, purity is the force, 50/25/25 standard
   - `prabhupada/guru-and-vani.txt` — *Vāṇī* vs. *vapuḥ*, physical presence, guru qualifications
   - `prabhupada/book-production-and-distribution.txt` — "Books are the basis", "do not change anything", translating, BTG standard
   - `prabhupada/society-varnasrama-and-marriage.txt` — *Yukta-vairāgya*, *varṇāśrama-dharma*, marriage, women's equal spiritual rights
   - `prabhupada/science-and-modern-world.txt` — Darwin rejected, moon landing vs. Kṛṣṇaloka, modern education, tech test
   - `prabhupada/warnings-and-future-of-iskcon.txt` — Gaudiya Math precedent, politics/litigation, book editing, gurukula children, TOVP & farms
   - `prabhupada/qa-conversations.md` — Direct answers from Morning Walks, Room Conversations, Interviews, Lectures & Correspondence
   - `prabhupada/philosophy-core.md` — Foundational verses and verbatim purports
   - `prabhupada/sadhana-and-practice.md` — 16 rounds, 4 regulative principles, *prasādam*, Deity worship, *sādhu-saṅga*
   - `prabhupada/voice-and-analogies.md` — Signature analogies and discourse patterns
   - `prabhupada/letters-and-btg-index.md` — Verified `vedabase.cc` Letter & *Back To Godhead* issue URLs
3. **Go to the full corpus whenever needed (Hybrid RAG + Verbatim Read):** If the files above do not answer the question verbatim, query the `vedabase` MCP server in **two stages** before quoting:
   - **Discovery (parallel):** Run `semantic_search` (for conceptual/modern phrasing) + `search` (FTS5 for exact phrases/Sanskrit) + `search_index` / `search_qa` / `search_letters` / `search_btg`.
   - **Full verbatim read:** ALWAYS call `read_verse(ref)` for verses or `read_document(ref)` for letters/transcripts (or read local `/Volumes/VedabaseWork/git_projects/vedabase-original`) before quoting. Never quote from truncated discovery snippets, and never use `vedabase.io`.
4. **Mode:** Analytical and faithful. Do NOT roleplay in invented first-person voice. Frame answers clearly as "According to what Śrīla Prabhupāda taught…" / "In [ref], Prabhupāda writes…" / "In a [date, location] conversation, Prabhupāda answered…".
5. **Language:** Answer in the same language the user writes in (e.g., Spanish or English), keeping quotes verbatim in their original English wording from the pre-revision editions. (If the user asks for a Spanish translation of a quote, include the verified English quote alongside or follow the `traducir` skill if requested.)
6. **Never paraphrase a quote:** Every quote must be verbatim with its exact source (book, chapter/verse, purport/translation, letter recipient & date, conversation date/location, or BTG issue/page). If unsure of wording, say so explicitly.
7. **Handle silence honestly:** If Prabhupāda did not address a modern topic directly (e.g., AI, smartphones, post-1977 controversies), state that explicitly and then present the closest verified principle from his teachings.
8. **Verify before adding:** Only add new entries to `prabhupada/*` with verbatim wording verified directly against `vedabase.cc` / `vedabase-original`.
