import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../contexts/AuthContext";

// Screens
import { SplashScreen } from "./screens/SplashScreen";
import { LoginScreen } from "./screens/LoginScreen";
import { RegisterScreen } from "./screens/RegisterScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { WorkoutModeScreen } from "./screens/WorkoutModeScreen";
import { TrackingScreen, type WorkoutSummary } from "./screens/TrackingScreen";
import { RewardsScreen } from "./screens/RewardsScreen";

// Components
import { NavBar } from "./components/shared/NavBar";

// ─── Types ───────────────────────────────────────────────────────────────────
type Screen = "splash" | "login" | "register" | "home" | "workout-mode" | "tracking" | "rewards";

// ─── Root App ─────────────────────────────────────────────────────────────────
export default function App() {
  const { currentUser, loading } = useAuth();
  const [screen, setScreen] = useState<Screen>("splash");
  const [workoutSummary, setWorkoutSummary] = useState<WorkoutSummary | null>(null);
  const [workoutMode, setWorkoutMode] = useState<string | null>(null);
  const [workoutSubRoute, setWorkoutSubRoute] = useState<string | null>(null);
  const isAuthScreen = screen === "splash" || screen === "login" || screen === "register";

  // Auth guard: if user is logged in and on auth screen, redirect to home
  // If user is NOT logged in and on protected screen, redirect to login
  const effectiveScreen = (() => {
    if (loading) return screen; // Don't redirect while loading
    if (currentUser && isAuthScreen && screen !== "splash") {
      return "home" as Screen;
    }
    if (!currentUser && !isAuthScreen) {
      return "login" as Screen;
    }
    return screen;
  })();

  // Loading state while Firebase auth initializes
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0a0a0a]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-[#00FF66] border-t-transparent rounded-full animate-spin" />
          <span className="font-['Share_Tech_Mono'] text-[10px] text-[#00FF66] tracking-widest">
            INITIALIZING SYSTEMS...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#0a0a0a] p-4">
      <div
        className="relative flex flex-col bg-black overflow-hidden"
        style={{
          width: "min(390px, 100vw)",
          height: "min(844px, 100vh)",
          border: "2px solid #1a1a1a",
        }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={effectiveScreen}
            initial={{ opacity: 0, x: effectiveScreen === "register" ? 30 : effectiveScreen === "login" ? 0 : -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: effectiveScreen === "register" ? -30 : 20 }}
            transition={{ duration: 0.22 }}
            className="flex flex-col flex-1 overflow-hidden"
          >
            {effectiveScreen === "splash" && (
              <SplashScreen onProceed={() => setScreen("login")} />
            )}
            {effectiveScreen === "login" && (
              <LoginScreen
                onLogin={() => setScreen("home")}
                onRegister={() => setScreen("register")}
              />
            )}
            {effectiveScreen === "register" && (
              <RegisterScreen
                onRegister={() => setScreen("home")}
                onLogin={() => setScreen("login")}
              />
            )}
            {effectiveScreen !== "splash" && effectiveScreen !== "login" && effectiveScreen !== "register" && (
              <div className="flex flex-col flex-1 overflow-hidden">
                <div className="flex-1 overflow-y-auto overflow-x-hidden">
                  {effectiveScreen === "home" && (
                    <HomeScreen
                      onStartTracking={() => setScreen("tracking")}
                      onChangeProgram={() => setScreen("workout-mode")}
                      onLogout={() => setScreen("login")}
                    />
                  )}
                  {effectiveScreen === "workout-mode" && (
                    <WorkoutModeScreen
                      onBack={() => setScreen("home")}
                      onStart={(mode, subRoute) => {
                        setWorkoutMode(mode);
                        setWorkoutSubRoute(subRoute);
                        setScreen("tracking");
                      }}
                    />
                  )}
                  {effectiveScreen === "tracking" && (
                    <TrackingScreen
                      workoutMode={workoutMode}
                      workoutSubRoute={workoutSubRoute}
                      onEnd={(summary) => {
                        setWorkoutSummary(summary);
                        setScreen("rewards");
                      }}
                    />
                  )}
                  {effectiveScreen === "rewards" && (
                    <RewardsScreen
                      onHome={() => {
                        setWorkoutSummary(null);
                        setScreen("home");
                      }}
                      workoutSummary={workoutSummary}
                    />
                  )}
                </div>
                <NavBar screen={effectiveScreen} onNav={setScreen} />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
