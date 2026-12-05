import React, { Suspense, lazy } from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  useParams,
} from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary";
import { GameProvider } from "./context/GameContext";

const StartPage = lazy(() => import("./components/StartPage"));
const Menu = lazy(() => import("./components/Menu"));
const Gamebox = lazy(() => import("./components/Gamebox"));
const NotFound = lazy(() => import("./components/NotFound"));

const LoadingFallback = () => (
  <div className="loading-fallback" role="status" aria-live="polite">
    <div className="loading-card">
      <div className="loading-spinner" aria-hidden="true" />
      <p>Loading game...</p>
    </div>
  </div>
);

function GameRoute() {
  const { category } = useParams();
  return <Gamebox category={category || "superhero"} />;
}

export default function App() {
  return (
    <Router>
      <GameProvider>
        <ErrorBoundary>
          <Suspense fallback={<LoadingFallback />}>
            <Routes>
              <Route path="/" element={<StartPage />} />
              <Route path="/menu" element={<Menu />} />
              <Route path="/main/:category" element={<GameRoute />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </GameProvider>
    </Router>
  );
}
