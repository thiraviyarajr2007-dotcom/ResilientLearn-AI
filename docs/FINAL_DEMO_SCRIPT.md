# ResilientLearn AI — Final Demo Script

1. **Landing & Auth (`https://resilientlearn-ai.web.app`):** Show Guest Mode local-first boundary and Google / Email sign-in.
2. **Onboarding & Privacy Fence (`/onboarding`, `/settings`):** Show that selecting Hybrid Mode does NOT auto-grant Cloud AI consent; demonstrate the explicit consent checkbox/toggle and Private Mode override.
3. **Local BM25 Grounding & AI Tutor (`/tutor`):** Ask `"Explain binary search in three simple sentences."` under Private Mode (blocked when no local model) and then with explicit Cloud Consent (live Gemini response + citations).
4. **Offline & Quiz/FSRS (`/quiz`, `/flashcards`, `/offline`):** Demonstrate offline persistence, FSRS scheduling, and Knowledge DNA.
