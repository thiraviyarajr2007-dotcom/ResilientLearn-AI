# ResilientLearn AI — Devpost Submission Draft

## Inspiration
Students need an AI study workspace that works reliably on unreliable campus/commute networks while keeping personal study materials private.

## What It Does
ResilientLearn AI combines local-first PDF.js document extraction, multilingual BM25 retrieval, adaptive quiz generation, and FSRS spaced repetition with **Firebase AI Logic Hybrid Inference** (`InferenceMode.PREFER_ON_DEVICE` / `ONLY_ON_DEVICE` / `ONLY_IN_CLOUD`).

## How We Built It
- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Vite, Motion, KaTeX.
- **Firebase:** Firebase AI Logic Hybrid Inference SDK, Firebase Auth (Google & Email/Password), Cloud Firestore (UID-isolated rules), App Check, and consent-gated Analytics.
- **Local Engines:** PDF.js worker extraction, Unicode-aware BM25 inverted index with `O(T)` reverse-index deletion, FSRS scheduler, and IndexedDB/OPFS crash-safe sync queue.
