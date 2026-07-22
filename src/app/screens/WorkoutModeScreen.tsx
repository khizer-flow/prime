import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Shield, Wind, Zap, Activity, ChevronRight, ArrowLeft, CheckCircle,
} from "lucide-react";

const mono = "font-['Share_Tech_Mono']";
const condensed = "font-['Barlow_Condensed']";

import { WORKOUT_MODES, type WorkoutMode } from "../../lib/constants";

export function WorkoutModeScreen({
  onBack,
  onStart,
}: {
  onBack: () => void;
  onStart: (mode: string, subRoute: string) => void;
}) {
  const [selectedMode, setSelectedMode] = useState<string | null>(null);
  const [selectedSubRoute, setSelectedSubRoute] = useState<string | null>(null);

  const activeMode = WORKOUT_MODES.find(m => m.id === selectedMode);

  const handleModeSelect = (modeId: string) => {
    if (selectedMode === modeId) {
      setSelectedMode(null);
      setSelectedSubRoute(null);
    } else {
      setSelectedMode(modeId);
      setSelectedSubRoute(null);
    }
  };

  const handleStart = () => {
    if (selectedMode && selectedSubRoute) {
      onStart(selectedMode, selectedSubRoute);
    }
  };

  const canStart = selectedMode && selectedSubRoute;

  return (
    <div className="relative flex flex-col h-full bg-black overflow-hidden">
      {/* Scanlines */}
      <div className="pointer-events-none absolute inset-0 z-0"
        style={{ background: "repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(0,255,102,0.01) 3px,rgba(0,255,102,0.01) 4px)" }} />

      {/* Top neon bar */}
      <div className="h-[3px] w-full flex-shrink-0 bg-[#00FF66]"
        style={{ boxShadow: "0 0 18px rgba(0,255,102,0.7)" }} />

      {/* Header */}
      <div className="px-5 pt-6 pb-0 flex-shrink-0 relative z-10">
        <div className="flex items-center justify-between mb-4">
          <button onClick={onBack} className="flex items-center gap-2 group">
            <ArrowLeft size={14} className="text-[#e0e0e0] group-hover:text-[#00FF66] transition-colors" />
            <span className={`${mono} text-[9px] text-[#e0e0e0] group-hover:text-[#00FF66] tracking-widest transition-colors`}>
              BACK_TO_DASHBOARD
            </span>
          </button>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 bg-[#00FF66] animate-pulse" />
            <span className={`${mono} text-[9px] text-[#00FF66] tracking-widest`}>SELECT_MODE</span>
          </div>
        </div>

        <div className="mb-4">
          <span className={`${mono} text-[9px] text-[#e0e0e0] tracking-[0.4em]`}>// CHOOSE YOUR PATH</span>
          <h2 className={`${condensed} text-4xl font-black text-white leading-none mt-1`}
            style={{ textShadow: "2px 2px 0 #00FF66" }}>
            WORKOUT<br />MODE
          </h2>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-5 pb-4 relative z-10">
        {/* Mode Cards */}
        <div className="flex flex-col gap-3 mb-4">
          <span className={`${mono} text-[9px] text-[#fff] tracking-widest`}>// SELECT TRAINING TYPE</span>
          <div className="grid grid-cols-2 gap-2">
            {WORKOUT_MODES.map(mode => {
              const Icon = mode.icon;
              const isActive = selectedMode === mode.id;
              return (
                <motion.button
                  key={mode.id}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => handleModeSelect(mode.id)}
                  className="flex flex-col items-center gap-2 p-4 border-2 transition-colors"
                  style={{
                    borderColor: isActive ? mode.color : "#333",
                    backgroundColor: isActive ? `${mode.color}10` : "#0a0a0a",
                    boxShadow: isActive ? `0 0 20px ${mode.color}30` : "none",
                  }}
                >
                  <div className="w-10 h-10 border-2 flex items-center justify-center"
                    style={{
                      borderColor: isActive ? mode.color : "#555",
                      backgroundColor: isActive ? `${mode.color}15` : "transparent",
                    }}>
                    <Icon size={20} style={{ color: isActive ? mode.color : "#ccc" }} />
                  </div>
                  <span className={`${condensed} text-base font-black tracking-wider`}
                    style={{ color: isActive ? mode.color : "#fff" }}>
                    {mode.label}
                  </span>
                  <span className={`${mono} text-[8px] text-center leading-tight`}
                    style={{ color: isActive ? mode.color : "#ccc" }}>
                    {mode.description}
                  </span>
                  {isActive && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: mode.color }}
                    />
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Sub-routes */}
        <AnimatePresence mode="wait">
          {activeMode && (
            <motion.div
              key={activeMode.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <span className={`${mono} text-[9px] tracking-widest`}
                  style={{ color: activeMode.color }}>
                  // {activeMode.label}_ROUTES
                </span>
                <span className={`${mono} text-[9px] text-[#fff]`}>
                  {selectedSubRoute ? "1 SELECTED" : "SELECT ONE"}
                </span>
              </div>

              <div className="flex flex-col gap-2">
                {activeMode.subRoutes.map(route => {
                  const isSelected = selectedSubRoute === route.id;
                  return (
                    <motion.button
                      key={route.id}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setSelectedSubRoute(isSelected ? null : route.id)}
                      className="flex items-center gap-3 p-4 border-2 transition-all"
                      style={{
                        borderColor: isSelected ? activeMode.color : "#333",
                        backgroundColor: isSelected ? `${activeMode.color}10` : "#0a0a0a",
                        boxShadow: isSelected ? `0 0 16px ${activeMode.color}25` : "none",
                      }}
                    >
                      <div className="w-8 h-8 border-2 flex items-center justify-center flex-shrink-0"
                        style={{
                          borderColor: isSelected ? activeMode.color : "#444",
                          backgroundColor: isSelected ? activeMode.color : "transparent",
                        }}>
                        {isSelected
                          ? <CheckCircle size={14} className="text-black" />
                          : <div className="w-2 h-2 rounded-full" style={{ backgroundColor: "#555" }} />
                        }
                      </div>
                      <div className="flex flex-col items-start flex-1">
                        <span className={`${condensed} text-sm font-bold tracking-wider`}
                          style={{ color: isSelected ? activeMode.color : "#ccc" }}>
                          {route.label}
                        </span>
                        <span className={`${mono} text-[8px]`}
                          style={{ color: isSelected ? activeMode.color : "#ccc" }}>
                          {route.description}
                        </span>
                      </div>
                      {isSelected && (
                        <ChevronRight size={16} style={{ color: activeMode.color }} />
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Fixed footer CTA */}
      <div className="px-5 pt-4 pb-5 flex-shrink-0 relative z-10 border-t border-[#222]">
        <motion.button
          onClick={handleStart}
          whileTap={canStart ? { scale: 0.97 } : {}}
          disabled={!canStart}
          className="w-full h-16 border-2 flex items-center justify-between px-5 relative overflow-hidden transition-all duration-200"
          style={{
            borderColor: canStart ? "#00FF66" : "#333",
            backgroundColor: canStart ? "#00FF66" : "transparent",
            boxShadow: canStart ? "0 0 36px rgba(0,255,102,0.45)" : "none",
            cursor: canStart ? "pointer" : "not-allowed",
          }}
        >
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: canStart ? "repeating-linear-gradient(45deg,#000 0,#000 1px,transparent 0,transparent 50%)" : "none", backgroundSize: "8px 8px" }} />
          <div className="flex flex-col items-start relative z-10">
            <span className={`${mono} text-[9px] tracking-widest`}
              style={{ color: canStart ? "black" : "#ccc" }}>
              {canStart ? `// ${selectedMode?.toUpperCase()} → ${selectedSubRoute?.toUpperCase().replace("-", "_")}` : "// SELECT MODE & ROUTE"}
            </span>
            <span className={`${condensed} text-2xl font-black tracking-wider leading-tight`}
              style={{ color: canStart ? "black" : "#ccc" }}>
              BEGIN SESSION
            </span>
          </div>
          <div className="relative z-10">
            <ChevronRight size={28} style={{ color: canStart ? "black" : "#ccc" }} strokeWidth={3} />
          </div>
        </motion.button>
      </div>

      {/* Bottom neon bar */}
      <div className="h-[3px] w-full flex-shrink-0 bg-[#00FF66]"
        style={{ boxShadow: "0 0 18px rgba(0,255,102,0.7)" }} />
    </div>
  );
}
