# ResilientLearn AI — Devpost Submission Draft

## Tagline
Privacy-first, offline-capable adaptive study OS powered by Firebase Hybrid AI (`InferenceMode.PREFER_ON_DEVICE`) and local BM25 grounding.

## What It Does
- **Local-First Grounding:** Indexes PDFs/notes locally with BM25 lexical retrieval and OPFS/IndexedDB persistence.
- **Deterministic Hybrid AI Arbiter:** Enforces Strict Private Mode (`ONLY_ON_DEVICE`), Hybrid Opt-In (`PREFER_ON_DEVICE`), or Cloud Mode (`ONLY_IN_CLOUD`) with explicit, account-scoped cloud consent.
- **Adaptive Study Workflows:** Socratic AI Tutor, FSRS-4.5 Flashcards, Source-Grounded Quizzes, and Knowledge DNA mastery topology.

## Built With
React 19, TypeScript, Vite, Tailwind CSS, Firebase Auth, Cloud Firestore, Firebase App Check (Fraud Defense), Firebase AI Logic (`gemini-3.5-flash-lite` + Chrome Prompt API).
