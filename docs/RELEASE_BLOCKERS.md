# Release Blockers (Before Final Hackathon Submission)

1. **App Check Site Key & Local Debug Token:** Register the Web App in Firebase Console → App Check, add `VITE_RECAPTCHA_SITE_KEY` to `.env.local`, and register the DevTools debug token.
2. **Deploy `firestore.rules`:** Run `npx firebase-tools deploy --only firestore:rules --project resilientlearn-ai` (after owner approval).
3. **Production Deployment & Demo Video:** Deploy to Vercel (`vercel.json` ready), add the production HTTPS domain to Firebase Authorized Domains & App Check, and record the <=3-minute demo video (`docs/DEMO_SCRIPT.md`).
