import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/shell/AppShell';
import { Skeleton } from './components/ui/Skeleton';
import { AppStateProvider } from './context/AppStateContext';
import { ThemeProvider } from './context/ThemeContext';
import { ROUTES } from './routes/registry';

const NotFoundPage = lazy(() => import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));
const S01LandingPage = lazy(() => import('./pages/mvp/S01LandingPage').then((m) => ({ default: m.S01LandingPage })));
const S02AuthPage = lazy(() => import('./pages/mvp/S02AuthPage').then((m) => ({ default: m.S02AuthPage })));
const S03OnboardingPage = lazy(() => import('./pages/mvp/S03OnboardingPage').then((m) => ({ default: m.S03OnboardingPage })));
const S04DeviceSetupPage = lazy(() => import('./pages/mvp/S04DeviceSetupPage').then((m) => ({ default: m.S04DeviceSetupPage })));
const S05DashboardPage = lazy(() => import('./pages/mvp/S05DashboardPage').then((m) => ({ default: m.S05DashboardPage })));
const S06SubjectWorkspacePage = lazy(() => import('./pages/mvp/S06SubjectWorkspacePage').then((m) => ({ default: m.S06SubjectWorkspacePage })));
const S07LibraryPage = lazy(() => import('./pages/mvp/S07LibraryPage').then((m) => ({ default: m.S07LibraryPage })));
const S08SmartImportPage = lazy(() => import('./pages/mvp/S08SmartImportPage').then((m) => ({ default: m.S08SmartImportPage })));
const S09SummarizerPage = lazy(() => import('./pages/mvp/S09SummarizerPage').then((m) => ({ default: m.S09SummarizerPage })));
const S10TutorPage = lazy(() => import('./pages/mvp/S10TutorPage').then((m) => ({ default: m.S10TutorPage })));
const S11QuizConfigPage = lazy(() => import('./pages/mvp/S11QuizConfigPage').then((m) => ({ default: m.S11QuizConfigPage })));
const S12QuizPlayerPage = lazy(() => import('./pages/mvp/S12QuizPlayerPage').then((m) => ({ default: m.S12QuizPlayerPage })));
const S13AssessmentResultsPage = lazy(() => import('./pages/mvp/S13AssessmentResultsPage').then((m) => ({ default: m.S13AssessmentResultsPage })));
const S14FlashcardWorkspacePage = lazy(() => import('./pages/mvp/S14FlashcardWorkspacePage').then((m) => ({ default: m.S14FlashcardWorkspacePage })));
const S15KnowledgeDnaPage = lazy(() => import('./pages/mvp/S15KnowledgeDnaPage').then((m) => ({ default: m.S15KnowledgeDnaPage })));
const S16OfflineCenterPage = lazy(() => import('./pages/mvp/S16OfflineCenterPage').then((m) => ({ default: m.S16OfflineCenterPage })));
const S17ObservabilityPage = lazy(() => import('./pages/mvp/S17ObservabilityPage').then((m) => ({ default: m.S17ObservabilityPage })));
const S18SettingsPage = lazy(() => import('./pages/mvp/S18SettingsPage').then((m) => ({ default: m.S18SettingsPage })));
const S19MindMapPage = lazy(() => import('./pages/roadmap/S19MindMapPage').then((m) => ({ default: m.S19MindMapPage })));
const S20StudyPlannerPage = lazy(() => import('./pages/roadmap/S20StudyPlannerPage').then((m) => ({ default: m.S20StudyPlannerPage })));
const S21MockExamPage = lazy(() => import('./pages/roadmap/S21MockExamPage').then((m) => ({ default: m.S21MockExamPage })));
const S22RevisionQueuePage = lazy(() => import('./pages/roadmap/S22RevisionQueuePage').then((m) => ({ default: m.S22RevisionQueuePage })));
const S23LearningAnalyticsPage = lazy(() => import('./pages/roadmap/S23LearningAnalyticsPage').then((m) => ({ default: m.S23LearningAnalyticsPage })));
const S24FocusModePage = lazy(() => import('./pages/roadmap/S24FocusModePage').then((m) => ({ default: m.S24FocusModePage })));
const S25StudyRoomsPage = lazy(() => import('./pages/roadmap/S25StudyRoomsPage').then((m) => ({ default: m.S25StudyRoomsPage })));
const S26MarketplacePage = lazy(() => import('./pages/roadmap/S26MarketplacePage').then((m) => ({ default: m.S26MarketplacePage })));
const S27TeacherDashboardPage = lazy(() => import('./pages/roadmap/S27TeacherDashboardPage').then((m) => ({ default: m.S27TeacherDashboardPage })));
const S28InstitutionAdminPage = lazy(() => import('./pages/roadmap/S28InstitutionAdminPage').then((m) => ({ default: m.S28InstitutionAdminPage })));
const S29BillingPage = lazy(() => import('./pages/roadmap/S29BillingPage').then((m) => ({ default: m.S29BillingPage })));
const S30SupportPage = lazy(() => import('./pages/roadmap/S30SupportPage').then((m) => ({ default: m.S30SupportPage })));

function PageFallback() {
  return (
    <div className="p-6 space-y-4">
      <Skeleton className="h-8 w-64" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}

function withShell(node: React.ReactNode) {
  return (
    <AppShell>
      <Suspense fallback={<PageFallback />}>{node}</Suspense>
    </AppShell>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <AppStateProvider>
        <BrowserRouter>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path={ROUTES.landing} element={<S01LandingPage />} />
              <Route path={ROUTES.auth} element={<S02AuthPage />} />
              <Route path={ROUTES.onboarding} element={<S03OnboardingPage />} />

              <Route path={ROUTES.setup} element={withShell(<S04DeviceSetupPage />)} />
              <Route path={ROUTES.dashboard} element={withShell(<S05DashboardPage />)} />
              <Route path={ROUTES.subjectsIndex} element={withShell(<S06SubjectWorkspacePage />)} />
              <Route path="/subjects/:id" element={withShell(<S06SubjectWorkspacePage />)} />
              <Route path={ROUTES.library} element={withShell(<S07LibraryPage />)} />
              <Route path={ROUTES.import} element={withShell(<S08SmartImportPage />)} />
              <Route path={ROUTES.summarizeIndex} element={withShell(<S09SummarizerPage />)} />
              <Route path="/summarize/:id" element={withShell(<S09SummarizerPage />)} />
              <Route path={ROUTES.tutor} element={withShell(<S10TutorPage />)} />
              <Route path={ROUTES.quizNew} element={withShell(<S11QuizConfigPage />)} />
              <Route path="/quiz/:id" element={withShell(<S12QuizPlayerPage />)} />
              <Route path="/quiz/:id/results" element={withShell(<S13AssessmentResultsPage />)} />
              <Route path={ROUTES.flashcards} element={withShell(<S14FlashcardWorkspacePage />)} />
              <Route path={ROUTES.knowledgeDna} element={withShell(<S15KnowledgeDnaPage />)} />
              <Route path={ROUTES.offline} element={withShell(<S16OfflineCenterPage />)} />
              <Route path={ROUTES.observability} element={withShell(<S17ObservabilityPage />)} />
              <Route path={ROUTES.settings} element={withShell(<S18SettingsPage />)} />

              {/* Future v2.5 Concepts */}
              <Route path={ROUTES.roadmap.mindmap} element={withShell(<S19MindMapPage />)} />
              <Route path={ROUTES.roadmap.planner} element={withShell(<S20StudyPlannerPage />)} />
              <Route path={ROUTES.roadmap.exam} element={withShell(<S21MockExamPage />)} />
              <Route path={ROUTES.roadmap.revision} element={withShell(<S22RevisionQueuePage />)} />
              <Route path={ROUTES.roadmap.analytics} element={withShell(<S23LearningAnalyticsPage />)} />
              <Route path={ROUTES.roadmap.focus} element={withShell(<S24FocusModePage />)} />

              {/* Future v3.0 Enterprise & Commercial Concepts */}
              <Route path={ROUTES.roadmap.rooms} element={withShell(<S25StudyRoomsPage />)} />
              <Route path={ROUTES.roadmap.market} element={withShell(<S26MarketplacePage />)} />
              <Route path={ROUTES.roadmap.teacher} element={withShell(<S27TeacherDashboardPage />)} />
              <Route path={ROUTES.roadmap.admin} element={withShell(<S28InstitutionAdminPage />)} />
              <Route path={ROUTES.roadmap.billing} element={withShell(<S29BillingPage />)} />
              <Route path={ROUTES.roadmap.support} element={withShell(<S30SupportPage />)} />

              {/* Branded 404 for unknown routes */}
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AppStateProvider>
    </ThemeProvider>
  );
}
