# Next Session Tasks (When External Tooling Is Available)

1. **Firebase Rules & Emulator Pass (`firestore-rules-author`):**
   - Update `isValidTimestamp` in `firestore.rules` to allow future timestamps for `dueAt` and `nextRetryAt`.
   - Split `allow read` into `allow get` + bounded `allow list: if isOwner(userId) && request.query.limit <= 100`.
   - Install Firebase CLI + Emulator Suite and run live rules & sync tests.
2. **Playwright / TestSprite E2E Execution:**
   - Install Playwright or TestSprite MCP/CLI and execute the 938 currently-blocked browser/integration cases in `../ResilientLearn-AI-QA/test-plans/master-test-inventory.json`.
3. **ESLint Fast-Refresh Cleanup (`DEF-011`):**
   - Extract `useAppState` and `useTheme` into `src/hooks/` to eliminate the 2 `react-refresh/only-export-components` warnings.
4. **Sign-Out Local Cache Purge:**
   - Clear IndexedDB `rl_offline_db`, `localStorage`, and `HybridAIService` user cache inside `signOutAccount()` for shared-device privacy.
