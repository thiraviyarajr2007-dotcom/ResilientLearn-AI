# Feature Functionality Matrix

| Feature | Classification | Notes |
| --- | --- | --- |
| Charcoal & Light Theme (`tokens.css`) | Fully functional | Central CSS variable tokens, instant switching |
| Document Import (`S08SmartImportPage`, `ingestionEngine`) | Fully functional (PDF/MD/TXT) | PDF.js per-page extraction, SHA-256, IndexedDB/OPFS, BM25 |
| Multilingual BM25 Retrieval (`retrievalEngine.ts`) | Fully functional | Unicode NFC + `Intl.Segmenter`, `O(T)` reverse-index deletion |
| Adaptive Quiz & Persistent Timer (`S11`/`S12`/`S13`) | Fully functional | Grounded generation, `deadlineAt` recovery, deterministic scoring |
| Flashcards FSRS (`S14FlashcardWorkspacePage`) | Fully functional | Spaced repetition scheduling & rating persistence |
| Firebase Auth (`S02AuthPage`, `firebaseClient.ts`) | Requires configuration | Complete SDK integration; requires `.env.local` keys |
| Cloud Gemini AI (`aiService.ts`) | Requires configuration | Complete SDK + CircuitBreaker + RateLimiter; requires `.env.local` |
| OCR Image / Whisper Audio STT | Unsupported (honest state) | Requires pasted transcript until local/cloud STT is integrated |
