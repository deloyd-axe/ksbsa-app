import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { HomeIndicator, StatusBar, framedOffsets } from './components/DeviceStage';
import { RequireAuth } from './components/RequireAuth';
import { DownloadProvider } from './components/DownloadManager';
import { InstallAppPrompt } from './components/InstallAppPrompt';
import { ToastProvider } from './components/Toast';
import { AuthProvider } from './lib/authContext';
import { useFramed } from './lib/framed';
import { ThemeProvider } from './lib/theme';
import { COURSES } from './quiz/data/courses';
import { loadExamSession } from './quiz/lib/examSession';
import { AboutPage } from './pages/AboutPage';
import { CoursePage } from './pages/CoursePage';
import { HomePage } from './pages/HomePage';
import { LecturerPage } from './pages/LecturerPage';
import { LibraryPage } from './pages/LibraryPage';
import { PastQuestionsPage } from './pages/PastQuestionsPage';
import { ProfilePage } from './pages/ProfilePage';
import { SearchPage } from './pages/SearchPage';
import { SignInPage } from './pages/SignInPage';

// Quiz banks are sizeable — load the quiz screens only when opened.
const QuizzesPage = lazy(() =>
  import('./quiz/pages/QuizzesPage').then((mod) => ({ default: mod.QuizzesPage })),
);
const QuizPage = lazy(() =>
  import('./quiz/pages/QuizPage').then((mod) => ({ default: mod.QuizPage })),
);
const ResultsPage = lazy(() =>
  import('./quiz/pages/ResultsPage').then((mod) => ({ default: mod.ResultsPage })),
);
const QuizSemestersPage = lazy(() =>
  import('./quiz/pages/QuizSemestersPage').then((mod) => ({ default: mod.QuizSemestersPage })),
);
const QuizListPage = lazy(() =>
  import('./quiz/pages/QuizListPage').then((mod) => ({ default: mod.QuizListPage })),
);

/** Keeps OS-level screenshot blocking active across ALL quiz pages whenever any quiz session is live. */
function QuizCaptureGuard() {
  const { pathname } = useLocation();
  useEffect(() => {
    const onQuizRoute = pathname.startsWith('/quiz');
    const hasActiveSession = onQuizRoute && COURSES.some((c) => loadExamSession(c.slug)?.status === 'active');
    try {
      const bridge = (
        window as unknown as {
          ReactNativeWebView?: { postMessage?: (msg: string) => void };
        }
      ).ReactNativeWebView;
      if (bridge && typeof bridge.postMessage === 'function') {
        bridge.postMessage(JSON.stringify({ type: 'ksbsa:screen-capture', allow: !hasActiveSession }));
      }
    } catch {
      // Plain browser — native bridge unavailable.
    }
  }, [pathname]);
  return null;
}

export function App() {
  const framed = useFramed();

  return (
    <ThemeProvider>
      <ToastProvider>
        <DownloadProvider>
          <AuthProvider>
          <QuizCaptureGuard />
          <InstallAppPrompt />
          <div className="app-root" style={framed ? framedOffsets : undefined}>
            {framed && <StatusBar />}

            <Suspense fallback={<div className="page" aria-busy="true" />}>
              <Routes>
                <Route path="/sign-in" element={<SignInPage />} />

                {/* Compulsory account gate: everything else needs a Google account. */}
                <Route element={<RequireAuth />}>
                  <Route element={<AppShell />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/library" element={<LibraryPage />} />
                    <Route path="/quizzes" element={<QuizzesPage />} />
                    <Route path="/past-questions" element={<PastQuestionsPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                  </Route>
                  <Route path="/search" element={<SearchPage />} />
                  <Route path="/course/:slug" element={<CoursePage />} />
                  <Route path="/lecturers/:id" element={<LecturerPage />} />
                  <Route path="/profile/about" element={<AboutPage />} />
                  <Route path="/profile/settings" element={<Navigate to="/profile" replace />} />
                  <Route path="/quizzes/results" element={<ResultsPage />} />
                  <Route path="/quizzes/:level" element={<QuizSemestersPage />} />
                  <Route path="/quizzes/:level/:semester" element={<QuizListPage />} />
                  <Route path="/quiz/:slug" element={<QuizPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
              </Routes>
            </Suspense>

            {framed && <HomeIndicator />}
          </div>
        </AuthProvider>
        </DownloadProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export function MobileApp() {
  return (
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );
}
