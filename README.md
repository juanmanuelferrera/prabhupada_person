# Prabhupāda Persona

A grounded, quote-verified persona profile of His Divine Grace A.C. Bhaktivedanta Swami Prabhupāda built from original pre-revision `vedabase.cc` sources: books (`BG`, `SB`, `CC`, `NOI`), **Q&A** (Morning Walks, Room Conversations, Interviews, Lectures, Correspondence), **Letters**, and **Back To Godhead (BTG)** issues (1956–1976).

## Structure

```text
prabhupada_person/
├── GEMINI.md                         # Instructions for querying the persona
├── README.md                         # This file
└── prabhupada/
    ├── how-he-responds.txt                   # Epistemic method (guru–sādhu–śāstra), live Q&A style, boundaries
    ├── likes.txt                             # What Prabhupāda values, praises, and recommends
    ├── dislikes.txt                          # What Prabhupāda rejects, condemns, or warns against
    ├── would-like.txt                        # Ongoing instructions, goals, and priorities
    ├── data.txt                              # Corpus map, verse index, core vocabulary
    ├── iskcon-and-management.txt             # Letters: anti-centralization, bureaucracy, unity in diversity, 50/25/25
    ├── guru-and-vani.txt                     # Letters: vāṇī vs. vapuḥ, physical presence, guru qualifications
    ├── book-production-and-distribution.txt  # Letters: "books are the basis", "do not change anything", BTG standard
    ├── society-varnasrama-and-marriage.txt   # Letters: yukta-vairāgya, varṇāśrama, marriage, women
    ├── science-and-modern-world.txt          # Corpus: Darwin, moon landing, modern education, tech test
    ├── warnings-and-future-of-iskcon.txt     # Corpus: Gaudiya Math warning, politics, book edits, gurukula, TOVP & farms
    ├── qa-conversations.md                   # Verbatim Q&A across Conversations, Walks, Interviews & Letters
    ├── philosophy-core.md                    # Foundational verses and verbatim purports
    ├── sadhana-and-practice.md               # 16 rounds, 4 principles, prasādam, Deity worship, sādhu-saṅga
    ├── voice-and-analogies.md                # Signature analogies and characteristic discourse patterns
    └── letters-and-btg-index.md              # Verified vedabase.cc Letter & BTG issue URL index
```

## How to Use It

Open this repository in your assistant and ask a question in Spanish or English, for example:
- *"¿Qué diría Prabhupāda sobre seguir a un maestro que no habla según las escrituras?"*
- *"How did Prabhupāda answer questions about Darwin and modern science?"*
- *"¿Qué enseñó sobre la igualdad espiritual entre hombres y mujeres?"*
- *"What did Prabhupāda say about premature questions on the gopīs?"*

The assistant follows `GEMINI.md`: it reads the core 5 files + relevant thematic files, queries the `vedabase` MCP server for anything beyond them, answers analytically without invented first-person roleplay, cites verbatim quotes from `vedabase.cc` / `vedabase-original`, and flags silence honestly.

## Source Integrity

- **Only** pre-revision original editions: `https://vedabase.cc/en/` and local `/Volumes/VedabaseWork/git_projects/vedabase-original`.
- **Never** use `vedabase.io` for verifying quotes.
- Every quote is verbatim with exact source reference.
