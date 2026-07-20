import { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import { StopCircle } from "lucide-react";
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

export function TrackingScreen({ onEnd }: { onEnd: (summary: WorkoutSummary) => void }) {
  const { currentUser, userProfile, refreshProfile } = useAuth();
  const [elapsed, setElapsed] = useState(0);
  const [rpm, setRpm] = useState(142);
  const [power, setPower] = useState(287);
  const [heartRate, setHeartRate] = useState(168);
  const [intensity, setIntensity] = useState(75);
  const [activeZone, setActiveZone] = useState(3);
  const [saving, setSaving] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Track peaks and averages
  const peakRpmRef = useRef(142);
  const powerSumRef = useRef(0);
  const hrSumRef = useRef(0);
  const ticksRef = useRef(0);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setElapsed(e => e + 1);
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
      setHeartRate(h => {
        const newH = Math.max(140, Math.min(185, h + (Math.random() - 0.5) * 4));
        hrSumRef.current += newH;
        return newH;
      });
      ticksRef.current += 1;
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  const formatTime = (s: number) => {
    const h = Math.floor(s / 3600).toString().padStart(2, "0");
    const m = Math.floor((s % 3600) / 60).toString().padStart(2, "0");
    const sec = (s % 60).toString().padStart(2, "0");
    return `${h}:${m}:${sec}`;
  };

  const zones = ["Z1", "Z2", "Z3", "Z4", "Z5"];
  const zoneColors = ["#00ccff", "#00FF66", "#FFD700", "#ff8800", "#ff3333"];

  const handleEndSession = async () => {
    if (saving) return;
    if (intervalRef.current) clearInterval(intervalRef.current);
    setSaving(true);

    const ticks = Math.max(1, ticksRef.current);
    const avgPwr = Math.round(powerSumRef.current / ticks);
    const avgHR = Math.round(hrSumRef.current / ticks);
    const peakR = Math.round(peakRpmRef.current);
    const calories = Math.round((elapsed / 60) * 8.5 * (intensity / 75));
    const xpEarned = calculateXP(elapsed, intensity);
    const distanceKm = Math.round((elapsed / 3600) * 25 * 10) / 10; // ~25 km/h avg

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
        // Determine sport from user's selected sports
        const sport = userProfile?.selectedSports?.[0] ?? "CYCLING";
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
          distanceKm,
          date: dateStr,
        };

        // Save workout to Firestore
        await saveWorkout(currentUser.uid, workoutData);

        // Update user stats
        await updateStatsAfterWorkout(currentUser.uid, {
          durationSeconds: elapsed,
          calories,
          avgPower: avgPwr,
          xpEarned,
          distanceKm,
        });

        // Update leaderboard
        const newXp = (userProfile?.xp ?? 0) + xpEarned;
        await updateLeaderboardEntry(currentUser.uid, {
          name: `${(userProfile?.lastName ?? "").toUpperCase()}, ${(userProfile?.firstName ?? "").charAt(0).toUpperCase()}.`,
          username: userProfile?.username ?? "",
          xp: newXp,
        });

        // Refresh profile in context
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
      <div className="flex items-center justify-between px-5 pt-10 pb-3 border-b-2 border-[#00FF66]">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#00FF66]" style={{ animation: "blinkDot 1s infinite" }} />
          <span className={`${mono} text-[#00FF66] text-[10px] tracking-widest`}>TRACKING ACTIVE</span>
        </div>
        <span className={`${mono} text-[#555] text-[10px] tracking-widest`}>GPS // HR // PWR</span>
      </div>
      <div className="flex flex-col items-center py-6 px-4 border-b border-[#1a1a1a]">
        <span className={`${mono} text-[#555] text-[11px] tracking-[0.4em] mb-1`}>CADENCE</span>
        <div className="flex items-end gap-2">
          <span className={`${mono} font-bold leading-none`}
            style={{ fontSize: "88px", color: "#00FF66", textShadow: "0 0 40px rgba(0,255,102,0.6)" }}>
            {Math.round(rpm)}
          </span>
          <span className={`${mono} text-[#555] text-2xl mb-4`}>RPM</span>
        </div>
      </div>
      <div className="grid grid-cols-3 border-b border-[#1a1a1a]">
        {[
          { label: "POWER", value: Math.round(power), unit: "W", color: "#FFD700" },
          { label: "HEART", value: Math.round(heartRate), unit: "BPM", color: "#ff3333" },
          { label: "ELAPSED", value: formatTime(elapsed), unit: "", color: "#00ccff" },
        ].map(({ label, value, unit, color }, i) => (
          <div key={i} className={`flex flex-col items-center py-4 ${i < 2 ? "border-r border-[#1a1a1a]" : ""}`}>
            <span className={`${mono} text-[#555] text-[9px] tracking-widest mb-1`}>{label}</span>
            <span className={`${mono} text-2xl font-bold`} style={{ color }}>{value}</span>
            {unit && <span className={`${mono} text-[#444] text-[9px]`}>{unit}</span>}
          </div>
        ))}
      </div>
      <div className="px-5 py-4 border-b border-[#1a1a1a]">
        <div className="flex items-center justify-between mb-2">
          <span className={`${mono} text-[#555] text-[9px] tracking-widest`}>HEART RATE ZONE</span>
          <span className={`${mono} text-[10px] font-bold`} style={{ color: zoneColors[activeZone - 1] }}>
            ZONE {activeZone} — THRESHOLD
          </span>
        </div>
        <div className="flex gap-1 h-8">
          {zones.map((z, i) => (
            <button key={z} onClick={() => setActiveZone(i + 1)} className="flex-1 flex items-center justify-center border"
              style={{ backgroundColor: activeZone === i + 1 ? zoneColors[i] : "transparent", borderColor: activeZone === i + 1 ? zoneColors[i] : "#333" }}>
              <span className={`${mono} text-[10px] font-bold`} style={{ color: activeZone === i + 1 ? "#000" : zoneColors[i] }}>{z}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="px-5 py-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className={`${mono} text-[#555] text-[9px] tracking-widest`}>EFFORT INTENSITY</span>
          <span className={`${mono} text-[#00FF66] text-sm font-bold`}>{intensity}%</span>
        </div>
        <div className="relative h-14 bg-[#0a0a0a] border-2 border-[#333] flex items-center px-2">
          <div className="absolute left-0 top-0 bottom-0 transition-all duration-100"
            style={{ width: `${intensity}%`, backgroundColor: "rgba(0,255,102,0.2)" }} />
          <input type="range" min={0} max={100} value={intensity} onChange={e => setIntensity(Number(e.target.value))}
            className="w-full relative z-10 appearance-none bg-transparent h-8 cursor-pointer"
            style={{ WebkitAppearance: "none" }} />
          <style>{`
            input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 32px; height: 48px; background: #00FF66; border: 2px solid #000; cursor: pointer; }
            input[type=range]::-webkit-slider-runnable-track { background: transparent; }
          `}</style>
        </div>
      </div>
      <div className="px-5 pb-10 mt-auto">
        <motion.button
          onClick={handleEndSession}
          whileTap={saving ? {} : { scale: 0.95 }}
          disabled={saving}
          className="w-full h-20 border-2 border-[#ff3333] bg-[#1a0000] flex items-center justify-between px-6"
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
