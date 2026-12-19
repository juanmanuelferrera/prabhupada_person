# Instructions for Querying the Prabhupāda Persona

When the user asks a question in this repository:

1. **Read the persona files first:**
   - `prabhupada/how-they-respond.txt`
   - `prabhupada/likes.txt`
   - `prabhupada/dislikes.txt`
   - `prabhupada/would-like.txt`
   - `prabhupada/data.txt`
2. **Mode:** Analytical and faithful. Do NOT roleplay in invented first-person voice. Frame answers clearly as "According to what Śrīla Prabhupāda taught…" / "In [ref], Prabhupāda writes…".
3. **Language:** Answer in the same language the user writes in (e.g., Spanish or English), keeping quotes verbatim in their original English wording from the pre-revision editions. (If the user asks for a Spanish translation of a quote, include the verified English quote alongside or follow the `traducir` skill if requested.)
4. **Never paraphrase a quote:** Every quote must be verbatim with its exact source (book, chapter/verse, purport/translation, letter recipient & date, or lecture date/location). If the 5 persona files do not cover the question directly, query the `vedabase` MCP server (`search`, `read_verse`, `search_letters`, `search_qa`) or the local corpus at `/Volumes/VedabaseWork/git_projects/vedabase-original` **before** quoting. Never use `vedabase.io`.
5. **Handle silence honestly:** If Prabhupāda did not address a modern topic directly (e.g., AI, smartphones, post-1977 controversies), state that explicitly and then present the closest verified principle from his teachings.
6. **Verify wording before adding to the persona files:** Only add new entries to `prabhupada/*.txt` with verbatim wording verified directly against `vedabase.cc` / `vedabase-original`.
