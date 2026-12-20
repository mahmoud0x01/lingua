import { useEffect } from "react";
import { Navigate, Route, Routes, useParams } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { Dashboard } from "@/pages/Dashboard";
import { Students } from "@/pages/Students";
import { StudentDetail } from "@/pages/StudentDetail";
import { Sessions } from "@/pages/Sessions";
import { Calendar } from "@/pages/Calendar";
import { Payments } from "@/pages/Payments";
import { Trials } from "@/pages/Trials";
import { Materials } from "@/pages/Materials";
import { TrialPlaybook } from "@/pages/TrialPlaybook";
import { StudyPlans } from "@/pages/StudyPlans";
import { Analytics } from "@/pages/Analytics";
import { Settings } from "@/pages/Settings";
import { Exam } from "@/pages/Exam";
import { ExamResults } from "@/pages/ExamResults";

const EXAM_ONLY = import.meta.env.VITE_EXAM_ONLY === "true";

/**
 * `/teach/:level` was the trial sheet's route before it was named for what it
 * is. Bookmarks and links shared before the rename still point there, so they
 * move across instead of 404ing. Trivial on purpose: no state, no effect.
 */
function LegacyTeachRedirect() {
  const { level } = useParams<{ level: string }>();
  return <Navigate to={`/trial/${level ?? ""}`} replace />;
}

export default function App() {
  useEffect(() => {
    if (!EXAM_ONLY) return;
    const prev = document.title;
    document.title = "Lingua — вступительный тест";
    return () => {
      document.title = prev;
    };
  }, []);

  // In exam-only deployments the tutor dashboard must never be the landing page.
  const homeTarget = EXAM_ONLY ? "/exam" : "/";

  return (
    <Routes>
      {/* The candidate's own test: no sidebar, no access to studio data. */}
      <Route path="exam" element={<Exam />} />
      <Route element={<AppShell />}>
        <Route
          index
          element={EXAM_ONLY ? <Navigate to={homeTarget} replace /> : <Dashboard />}
        />

        <Route path="students" element={<Students />} />
        <Route path="students/:studentId" element={<StudentDetail />} />
        <Route path="sessions" element={<Sessions />} />
        <Route path="calendar" element={<Calendar />} />
        <Route path="payments" element={<Payments />} />
        <Route path="trials" element={<Trials />} />
        <Route path="materials" element={<Materials />} />
        <Route path="trial/:level" element={<TrialPlaybook />} />
        <Route path="teach/:level" element={<LegacyTeachRedirect />} />
        <Route path="plans" element={<StudyPlans />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="exam-results" element={<ExamResults />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<Navigate to={homeTarget} replace />} />
      </Route>
    </Routes>
  );
}
