# ChatGPT Work — Round 02 Handoff

Target URL: `https://resilientlearn-ai.web.app`
All `CW-001` through `CW-013` fixes are deployed and ready for Round 02 regression verification:
- `CW-001`: Upload TXT/PDF/paste on `/import`, reload `/library`, confirm persistence.
- `CW-008`: Upload UTF-8 `.txt` file, confirm no PDF parser invocation.
- `CW-002`: Open `/summarize/:id` for two distinct sources and click `Regenerate`.
- `CW-003, 004, 005, 009, 012, 013`: Generate 10-question quiz from 1 selected source, step Q1..Q10, submit 0 answers, verify `0/10`, `0%`, `No Answers Submitted`.
- `CW-010, 007`: Multi-turn `/tutor` follow-up + clean citations.
- `CW-006, 011`: Source card synthesis on `/flashcards` and non-overlapping folder cards on `/library`.
