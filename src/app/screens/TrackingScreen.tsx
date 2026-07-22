import { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { StopCircle, Minus, Plus, Play, Pause, FastForward } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../../contexts/AuthContext";
import { saveWorkout, calculateXP, type WorkoutData } from "../../lib/workoutService";
import { updateStatsAfterWorkout } from "../../lib/userService";
import { updateLeaderboardEntry } from "../../lib/leaderboardService";

const mono = "font-['Share_Tech_Mono']";
const condensed = "font-['Barlow_Condensed']";

export interface WorkoutSummary {
  durationSeconds: number;
  durationFormatted: string;
  calories: number;
  avgPower: number;
  peakRpm: number;
  avgHeartRate: number;
  xpEarned: number;
  intensity: number;
}

export function TrackingScreen({ onEnd, workoutMode, workoutSubRoute }: { onEnd: (summary: WorkoutSummary) => void; workoutMode?: string | null; workoutSubRoute?: string | null }) {
  const { currentUser, userProfile, refreshProfile } = useAuth();
  
  const activeMode = workoutMode || userProfile?.primaryProgram || "strength";
  const activeSubRoute = workoutSubRoute || userProfile?.primarySubProgram || "weight-gain";
  
  // Shared state
  const [elapsed, setElapsed] = useState(0);
  const [heartRate, setHeartRate] = useState(110);
  const [intensity, setIntensity] = useState(75);
  const [activeZone, setActiveZone] = useState(3);
  const [saving, setSaving] = useState(false);
  
  // Cycling / Default state
  const [rpm, setRpm] = useState(142);
  const [power, setPower] = useState(287);
  
  // Strength state
  const [reps, setReps] = useState(0);
  const [sets, setSets] = useState(1);
  const [weight, setWeight] = useState(80); // manual kg control

  // Cardio state
  const [pace, setPace] = useState(5.50); // min/km manual control
  const [distanceKm, setDistanceKm] = useState(0.0);

  // HIIT state
  const [rounds, setRounds] = useState(1);
  const [isWorkPhase, setIsWorkPhase] = useState(true);
  const [phaseTime, setPhaseTime] = useState(45);
  const [timerPaused, setTimerPaused] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Track peaks and averages
  const peakRpmRef = useRef(142);
  const powerSumRef = useRef(0);
  const hrSumRef = useRef(0);
  const ticksRef = useRef(0);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setElapsed(e => e + 1);
      
      // Heart Rate still fluctuates automatically (as user cannot manually control their own HR)
      // Base HR fluctuates based on the intensity slider
      setHeartRate(h => {
        const targetHr = 100 + (intensity * 0.8);
        const diff = targetHr - h;
        const newH = Math.max(80, Math.min(195, h + (diff * 0.1) + (Math.random() - 0.5) * 4));
        hrSumRef.current += newH;
        return newH;
      });
      ticksRef.current += 1;

      if (activeMode === "strength") {
        // NO AUTO LOGIC: Strength mode is entirely manual
      } else if (activeMode === "cardio") {
        // Distance accumulates based purely on user-set pace
        // Speed in km/h = 60 / pace
        setDistanceKm(d => d + (1 / (pace * 60)));
      } else if (activeMode === "hiit") {
        if (!timerPaused) {
          setPhaseTime(pt => {
             if (pt <= 0) {
                setIsWorkPhase(w => {
                   const newWorkPhase = !w;
                   if (!newWorkPhase) setRounds(r => r + 1); 
                   return newWorkPhase;
                });
                return isWorkPhase ? 15 : 45; // Transition phase
             }
             return pt - 1;
          });
        }
      } else {
        // Generic / Cycling default behavior
        setRpm(r => {
          const newR = Math.max(80, Math.min(200, r + (Math.random() - 0.5) * 8));
          if (newR > peakRpmRef.current) peakRpmRef.current = newR;
          return newR;
        });
        setPower(p => {
          const newP = Math.max(180, Math.min(380, p + (Math.random() - 0.5) * 15));
          powerSumRef.current += newP;
          return newP;
        });
      }
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [activeMode, isWorkPhase, pace, timerPaused, intensity]);

  const formatTime = (s: number) => {
    const h = Math.floor(s / 3600).toString().padStart(2, "0");
    const m = Math.floor((s % 3600) / 60).toString().padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${h}:${m}:${sec}`;
  };

  const zones = ["Z1", "Z2", "Z3", "Z4", "Z5"];
  const zoneColors = ["#00ccff", "#00FF66", "#FFD700", "#ff8800", "#ff3333"];

  // HIIT Manual Controls
  const skipPhase = () => {
    setIsWorkPhase(w => {
       const newWorkPhase = !w;
       if (!newWorkPhase) setRounds(r => r + 1); 
       setPhaseTime(newWorkPhase ? 45 : 15);
       return newWorkPhase;
    });
  };

  const handleEndSession = async () => {
    if (saving) return;
    if (intervalRef.current) clearInterval(intervalRef.current);
    setSaving(true);

    const ticks = Math.max(1, ticksRef.current);
    const avgPwr = activeMode && activeMode !== "cycling" ? 0 : Math.round(powerSumRef.current / ticks);
    const avgHR = Math.round(hrSumRef.current / ticks);
    const peakR = activeMode && activeMode !== "cycling" ? 0 : Math.round(peakRpmRef.current);
    const calories = Math.round((elapsed / 60) * 8.5 * (intensity / 75));
    const xpEarned = calculateXP(elapsed, intensity);
    
    let finalDistance = 0;
    if (activeMode === "cardio") {
      finalDistance = Math.round(distanceKm * 100) / 100;
    } else if (!activeMode || activeMode === "cycling") {
      finalDistance = Math.round((elapsed / 3600) * 25 * 10) / 10;
    }

    const summary: WorkoutSummary = {
      durationSeconds: elapsed,
      durationFormatted: formatTime(elapsed),
      calories,
      avgPower: avgPwr,
      peakRpm: peakR,
      avgHeartRate: avgHR,
      xpEarned,
      intensity,
    };

    if (currentUser) {
      try {
        const sport = activeMode
          ? `${activeMode.toUpperCase()} - ${(activeSubRoute ?? "").toUpperCase().replace("-", " ")}`
          : userProfile?.selectedSports?.[0] ?? "CYCLING";
        const now = new Date();
        const dateStr = now.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase();

        const workoutData: WorkoutData = {
          sport,
          durationSeconds: elapsed,
          durationFormatted: formatTime(elapsed),
          calories,
          avgPower: avgPwr,
          peakRpm: peakR,
          avgHeartRate: avgHR,
          xpEarned,
          intensity,
          distanceKm: finalDistance,
          date: dateStr,
        };
        
        if (activeMode) workoutData.mode = activeMode;
        if (activeSubRoute) workoutData.subRoute = activeSubRoute;

        await saveWorkout(currentUser.uid, workoutData);

        await updateStatsAfterWorkout(currentUser.uid, {
          durationSeconds: elapsed,
          calories,
          avgPower: avgPwr,
          xpEarned,
          distanceKm: finalDistance,
          mode: activeMode,
        });

        const newXp = (userProfile?.xp ?? 0) + xpEarned;
        await updateLeaderboardEntry(currentUser.uid, {
          name: `${(userProfile?.lastName ?? "").toUpperCase()}, ${(userProfile?.firstName ?? "").charAt(0).toUpperCase()}.`,
          username: userProfile?.username ?? "",
          xp: newXp,
        });

        await refreshProfile();

        toast.success("SESSION SAVED", {
          description: `+${xpEarned} XP earned!`,
          style: { background: "#0a0a0a", border: "1px solid #00FF66", color: "#00FF66" },
        });
      } catch (err) {
        console.error("Failed to save workout:", err);
        toast.error("SAVE FAILED", {
          description: "Workout data could not be saved. Check your connection.",
          style: { background: "#0a0a0a", border: "1px solid #ff3333", color: "#ff3333" },
        });
      }
    }

    setSaving(false);
    onEnd(summary);
  };

  // --- Dynamic Render Functions based on mode ---
  const renderMainMetric = () => {
    switch (activeMode) {
      case "strength":
        return (
          <div className="flex flex-col py-6 px-4 border-b border-[#1a1a1a]">
            {/* Weight Control */}
            <div className="flex items-center justify-between mb-4 bg-[#0a0a0a] border-2 border-[#333] p-2">
              <button onClick={() => setWeight(w => Math.max(0, w - 2.5))} className="p-2 border border-[#333] hover:border-[#FFD700] transition-colors">
                <Minus size={16} className="text-[#fff]" />
              </button>
              <div className="flex items-baseline gap-1">
                <span className={`${mono} text-2xl font-bold text-[#FFD700]`}>{weight}</span>
                <span className={`${mono} text-sm text-[#ccc]`}>KG</span>
              </div>
              <button onClick={() => setWeight(w => w + 2.5)} className="p-2 border border-[#333] hover:border-[#FFD700] transition-colors">
                <Plus size={16} className="text-[#fff]" />
              </button>
            </div>
            
            {/* Display Stats */}
            <div className="flex items-end justify-center gap-3 mb-6">
              <span className={`${mono} font-bold leading-none`}
                style={{ fontSize: "96px", color: "#FFD700", textShadow: "0 0 40px rgba(255,215,0,0.4)" }}>
                {reps}
              </span>
              <div className="flex flex-col mb-4 items-start">
                <span className={`${mono} text-[#fff] text-2xl`}>REPS</span>
                <span className={`${mono} text-[#e0e0e0] text-sm tracking-widest`}>SET {sets}</span>
              </div>
            </div>

            {/* Interactive Actions */}
            <div className="flex items-center gap-3">
              <motion.button 
                whileTap={{ scale: 0.95 }}
                onClick={() => setReps(r => r + 1)}
                className="flex-1 h-16 bg-[#1a1a00] border-2 border-[#FFD700] flex items-center justify-center">
                <span className={`${condensed} text-2xl font-black text-[#FFD700] tracking-wider`}>LOG REP</span>
              </motion.button>
              <motion.button 
                whileTap={{ scale: 0.95 }}
                onClick={() => { setSets(s => s + 1); setReps(0); }}
                className="h-16 px-6 bg-[#0a0a0a] border-2 border-[#444] flex items-center justify-center">
                <span className={`${condensed} text-xl font-bold text-[#fff] tracking-wider`}>FINISH SET</span>
              </motion.button>
            </div>
          </div>
        );
      case "cardio":
        return (
          <div className="flex flex-col items-center py-6 px-4 border-b border-[#1a1a1a]">
            <span className={`${mono} text-[#ccc] text-[11px] tracking-[0.4em] mb-3`}>TARGET PACE</span>
            
            {/* Manual Pace Control */}
            <div className="flex items-center justify-center gap-6 w-full mb-2">
              <button onClick={() => setPace(p => Math.max(3.0, p - 0.1))} className="p-4 rounded-full border-2 border-[#333] hover:border-[#00FF66] transition-colors bg-[#0a0a0a]">
                <Minus size={24} className="text-[#00FF66]" />
              </button>
              
              <div className="flex items-end gap-2 w-48 justify-center">
                <span className={`${mono} font-bold leading-none`}
                  style={{ fontSize: "80px", color: "#00FF66", textShadow: "0 0 40px rgba(0,255,102,0.4)" }}>
                  {pace.toFixed(2)}
                </span>
              </div>
              
              <button onClick={() => setPace(p => p + 0.1)} className="p-4 rounded-full border-2 border-[#333] hover:border-[#00FF66] transition-colors bg-[#0a0a0a]">
                <Plus size={24} className="text-[#00FF66]" />
              </button>
            </div>
            <span className={`${mono} text-[#fff] text-xl mb-4`}>MIN/KM</span>
          </div>
        );
      case "hiit":
        const hiitColor = isWorkPhase ? "#ff6633" : "#00ccff";
        return (
          <div className="flex flex-col items-center py-6 px-4 border-b border-[#1a1a1a]">
            <span className={`${mono} text-[#ccc] text-[11px] tracking-[0.4em] mb-1`}>
              {isWorkPhase ? "WORK PHASE" : "REST PHASE"}
            </span>
            <div className="flex items-end gap-2 mb-6">
              <span className={`${mono} font-bold leading-none`}
                style={{ fontSize: "96px", color: hiitColor, textShadow: `0 0 40px ${hiitColor}66` }}>
                {phaseTime}
              </span>
              <span className={`${mono} text-[#fff] text-2xl mb-4`}>SEC</span>
            </div>

            {/* Manual HIIT Controls */}
            <div className="flex items-center w-full gap-3">
              <motion.button 
                whileTap={{ scale: 0.95 }}
                onClick={() => setTimerPaused(!timerPaused)}
                className="flex-1 h-14 bg-[#0a0a0a] border-2 flex items-center justify-center gap-2"
                style={{ borderColor: timerPaused ? "#00FF66" : "#444" }}>
                {timerPaused ? <Play size={20} className="text-[#00FF66]" /> : <Pause size={20} className="text-[#fff]" />}
                <span className={`${condensed} text-xl font-bold tracking-wider`} style={{ color: timerPaused ? "#00FF66" : "#fff" }}>
                  {timerPaused ? "RESUME" : "PAUSE"}
                </span>
              </motion.button>
              <motion.button 
                whileTap={{ scale: 0.95 }}
                onClick={skipPhase}
                className="flex-1 h-14 bg-[#0a0a0a] border-2 border-[#444] hover:border-[#fff] flex items-center justify-center gap-2 transition-colors">
                <FastForward size={20} className="text-[#fff]" />
                <span className={`${condensed} text-xl font-bold text-[#fff] tracking-wider`}>SKIP</span>
              </motion.button>
            </div>
          </div>
        );
      case "flexibility":
      default: // generic/cycling
        return (
          <div className="flex flex-col items-center py-6 px-4 border-b border-[#1a1a1a]">
            <span className={`${mono} text-[#ccc] text-[11px] tracking-[0.4em] mb-1`}>CADENCE</span>
            <div className="flex items-end gap-2">
              <span className={`${mono} font-bold leading-none`}
                style={{ fontSize: "88px", color: "#00FF66", textShadow: "0 0 40px rgba(0,255,102,0.6)" }}>
                {Math.round(rpm)}
              </span>
              <span className={`${mono} text-[#fff] text-2xl mb-4`}>RPM</span>
            </div>
          </div>
        );
    }
  };

  const renderSecondaryMetrics = () => {
    let metrics = [];
    switch (activeMode) {
      case "strength":
        metrics = [
          { label: "AVG HEART", value: Math.round(heartRate), unit: "BPM", color: "#ff3333" },
          { label: "ELAPSED", value: formatTime(elapsed), unit: "", color: "#00ccff" },
        ];
        break;
      case "cardio":
        metrics = [
          { label: "DISTANCE", value: distanceKm.toFixed(2), unit: "KM", color: "#00FF66" },
          { label: "HEART", value: Math.round(heartRate), unit: "BPM", color: "#ff3333" },
          { label: "ELAPSED", value: formatTime(elapsed), unit: "", color: "#00ccff" },
        ];
        break;
      case "hiit":
        metrics = [
          { label: "ROUNDS", value: rounds, unit: "", color: "#ff6633" },
          { label: "HEART", value: Math.round(heartRate), unit: "BPM", color: "#ff3333" },
          { label: "ELAPSED", value: formatTime(elapsed), unit: "", color: "#00ccff" },
        ];
        break;
      case "flexibility":
        metrics = [
          { label: "CALORIES", value: Math.round((elapsed / 60) * 8.5 * (intensity / 75)), unit: "KCAL", color: "#FFD700" },
          { label: "HEART", value: Math.round(heartRate), unit: "BPM", color: "#ff3333" },
          { label: "ELAPSED", value: formatTime(elapsed), unit: "", color: "#00ccff" },
        ];
        break;
      default:
        metrics = [
          { label: "POWER", value: Math.round(power), unit: "W", color: "#FFD700" },
          { label: "HEART", value: Math.round(heartRate), unit: "BPM", color: "#ff3333" },
          { label: "ELAPSED", value: formatTime(elapsed), unit: "", color: "#00ccff" },
        ];
    }

    return (
      <div className={`grid grid-cols-${metrics.length} border-b border-[#1a1a1a]`}>
        {metrics.map(({ label, value, unit, color }, i) => (
          <div key={i} className={`flex flex-col items-center py-4 ${i < metrics.length - 1 ? "border-r border-[#1a1a1a]" : ""}`}>
            <span className={`${mono} text-[#e0e0e0] text-[9px] tracking-widest mb-1`}>{label}</span>
            <span className={`${mono} text-2xl font-bold`} style={{ color }}>{value}</span>
            {unit && <span className={`${mono} text-[#ccc] text-[9px]`}>{unit}</span>}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="relative flex flex-col min-h-full bg-black overflow-hidden">
      <div className="pointer-events-none absolute inset-0 z-20"
        style={{ boxShadow: "inset 0 0 0 3px #00FF66, inset 0 0 30px rgba(0,255,102,0.3)", animation: "pulseGlow 2s ease-in-out infinite" }} />
      <style>{`
        @keyframes pulseGlow {
          0%, 100% { box-shadow: inset 0 0 0 3px #00FF66, inset 0 0 30px rgba(0,255,102,0.3); }
          50% { box-shadow: inset 0 0 0 3px #00FF66, inset 0 0 60px rgba(0,255,102,0.5); }
        }
        @keyframes blinkDot { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
      `}</style>
      
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-10 pb-3 border-b-2 border-[#00FF66]">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#00FF66]" style={{ animation: "blinkDot 1s infinite" }} />
          <span className={`${mono} text-[#00FF66] text-[10px] tracking-widest`}>TRACKING ACTIVE</span>
        </div>
        <span className={`${mono} text-[#fff] text-[10px] tracking-widest`}>
          {workoutMode && workoutSubRoute
            ? `${workoutMode.toUpperCase()} → ${workoutSubRoute.toUpperCase().replace("-", "_")}`
            : "GPS // HR // PWR"}
        </span>
      </div>
      
      {/* Dynamic Main Metric */}
      {renderMainMetric()}

      {/* Dynamic Secondary Metrics */}
      {renderSecondaryMetrics()}

      <div className="px-5 py-4 border-b border-[#1a1a1a]">
        <div className="flex items-center justify-between mb-2">
          <span className={`${mono} text-[#ccc] text-[9px] tracking-widest`}>HEART RATE ZONE</span>
          <span className={`${mono} text-[10px] font-bold`} style={{ color: zoneColors[activeZone - 1] }}>
            ZONE {activeZone} — THRESHOLD
          </span>
        </div>
        <div className="flex gap-1 h-8">
          {zones.map((z, i) => (
            <button key={z} onClick={() => setActiveZone(i + 1)} className="flex-1 flex items-center justify-center border transition-colors"
              style={{ backgroundColor: activeZone === i + 1 ? zoneColors[i] : "transparent", borderColor: activeZone === i + 1 ? zoneColors[i] : "#444" }}>
              <span className={`${mono} text-[10px] font-bold`} style={{ color: activeZone === i + 1 ? "#000" : zoneColors[i] }}>{z}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 py-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className={`${mono} text-[#ccc] text-[9px] tracking-widest`}>EFFORT INTENSITY</span>
          <span className={`${mono} text-[#00FF66] text-sm font-bold`}>{intensity}%</span>
        </div>
        <div className="relative h-14 bg-[#0a0a0a] border-2 border-[#444] flex items-center px-2">
          <div className="absolute left-0 top-0 bottom-0 transition-all duration-100"
            style={{ width: `${intensity}%`, backgroundColor: "rgba(0,255,102,0.2)" }} />
          <input type="range" min={0} max={100} value={intensity} onChange={e => setIntensity(Number(e.target.value))}
            className="w-full relative z-10 appearance-none bg-transparent h-8 cursor-pointer"
            style={{ WebkitAppearance: "none" }} />
          <style>{`
            input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 32px; height: 48px; background: #00FF66; border: 2px solid #000; cursor: pointer; box-shadow: 0 0 10px rgba(0,255,102,0.5); }
            input[type=range]::-webkit-slider-runnable-track { background: transparent; }
          `}</style>
        </div>
      </div>

      <div className="px-5 pb-10 mt-auto">
        <motion.button
          onClick={handleEndSession}
          whileTap={saving ? {} : { scale: 0.95 }}
          disabled={saving}
          className="w-full h-20 border-2 border-[#ff3333] bg-[#1a0000] flex items-center justify-between px-6 transition-colors hover:bg-[#330000]"
          style={{ minHeight: "80px" }}>
          <div className="flex flex-col items-start">
            <span className={`${mono} text-[#ff3333] text-[9px] tracking-widest`}>
              {saving ? "// SAVING_DATA..." : "// TERMINATE_SESSION"}
            </span>
            <span className={`${condensed} text-[#ff3333] text-2xl font-black tracking-wider`}>
              {saving ? "SAVING..." : "END SESSION"}
            </span>
          </div>
          {saving
            ? <div className="w-8 h-8 border-2 border-[#ff3333] border-t-transparent rounded-full animate-spin" />
            : <StopCircle size={36} className="text-[#ff3333]" />
          }
        </motion.button>
      </div>
    </div>
  );
}
