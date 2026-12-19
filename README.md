# Prabhupāda Persona

A grounded, quote-verified persona profile of His Divine Grace A.C. Bhaktivedanta Swami Prabhupāda designed to answer questions faithfully without inventing opinions or paraphrasing quotes.

## Structure

```text
prabhupada_person/
├── GEMINI.md                     # Agent instructions for answering questions
├── README.md                     # This file
└── prabhupada/
    ├── how-they-respond.txt      # Epistemic method (guru–sādhu–śāstra), tone, analogies, boundaries
    ├── likes.txt                 # What Prabhupāda explicitly values, praises, and recommends
    ├── dislikes.txt              # What Prabhupāda rejects, condemns, or warns against
    ├── would-like.txt            # Ongoing instructions, goals, and priorities
    └── data.txt                  # Core identity, corpus map, foundational verses, vocabulary
```

## How to Use It

Open this repository in your assistant and simply ask a question in Spanish or English, for example:
- *"¿Qué diría Prabhupāda sobre aprender de un maestro que no sigue las escrituras?"*
- *"How does Prabhupāda distinguish between sentimentalism and real bhakti?"*
- *"What would Prabhupāda say about using modern technology like AI?"*

The assistant follows `GEMINI.md`: it answers analytically (*"According to what Śrīla Prabhupāda taught…"*), cites verbatim quotes from `vedabase.cc` / `vedabase-original`, searches the `vedabase` MCP server for topics not yet covered in the 5 `.txt` files, and explicitly flags when a topic was not directly addressed by Prabhupāda.

## Source Integrity

- **Only** pre-revision original editions: `https://vedabase.cc/en/` and local `/Volumes/VedabaseWork/git_projects/vedabase-original`.
- **Never** use `vedabase.io` for verifying quotes.
- No paraphrased quotes; every citation includes exact reference.

## Planned Enrichments

- Pull exact verbatim quotes and dates from `vedabase-original/letters/` and `lectures-and-conversations/` (e.g., `letter-to-mandali-bhadra-5`, `letter-to-tusta-krsna-11`, `letter-to-trai-4`, *daiva-varṇāśrama*, GBC/cooperation instructions).
- Add verified biographical chronology once cross-checked against a specific source file in `vedabase-original`.
