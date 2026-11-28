# Analytics Event Registry (`src/services/analyticsService.ts`)

All events pass through `trackLearningEvent()` which enforces Private Mode suppression (`zeroEgressActive`), 1500ms deduplication, and `sanitizeAnalyticsParams()` (stripping `email`, `password`, `otp`, `token`, `prompt`, `content`, `excerpt`, `documentText`).

| Event Name | Trigger | Allowed Parameters |
| --- | --- | --- |
| `document_imported` | Local ingestion succeeds | `fileType`, `chunksCount` |
| `quiz_completed` | Quiz submitted & scored | `scorePercent`, `subjectId` |
| `study_session_started` | Workspace session initialized | `subjectId` |
| `flashcard_reviewed` | Flashcard rated | `rating` |
