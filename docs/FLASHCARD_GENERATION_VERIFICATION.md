# Flashcard Generation Verification (`WORK-006`)

- Replaced the Phase 02 prototype toast in `S14FlashcardWorkspacePage.tsx` with `synthesizeFlashcardsFromSources(selectedSourceIds)` in `AppStateContext.tsx`.
- Extracts unique, source-grounded active-recall cards from the selected library sources' chunks (`getSourceChunks`), deduplicates against existing cards, persists the updated `flashcards` deck per `userId`, and integrates with FSRS-4.5 rating & review scheduling.
- Clearly labels extractive source synthesis (`Extractive` badge) rather than misrepresenting it as cloud generative AI.
