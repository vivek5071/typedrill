import { createBrowserRouter, Link } from "react-router-dom";
import { AppShell } from "../components/AppShell";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { DrillPage } from "../features/drill/DrillPage";
import { LessonPage } from "../features/lesson-player/LessonPage";
import { ProgressPage } from "../features/progress/ProgressPage";
import { ReviewPage } from "../features/review/ReviewPage";

function RouteError() {
  return (
    <main className="loading-state">
      <h1>That page does not exist.</h1>
      <Link to="/">Return to today</Link>
    </main>
  );
}

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      {
        path: "/",
        element: <DashboardPage />,
      },
      {
        path: "/learn/:lessonId",
        element: <LessonPage />,
      },
      {
        path: "/review",
        element: <ReviewPage />,
      },
      {
        path: "/drill",
        element: <DrillPage />,
      },
      {
        path: "/progress",
        element: <ProgressPage />,
      },
    ],
  },
]);
