import { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  Wind, Shield, Zap, Eye, Activity, Trophy, Star,
  Play, LogOut, Settings2,
} from "lucide-react";
import { toast } from "sonner";
import { StatBar } from "../components/shared/StatBar";
import { useAuth } from "../../contexts/AuthContext";
import { getWorkouts, type WorkoutData } from "../../lib/workoutService";
import { logoutUser } from "../../lib/authService";
import { WORKOUT_MODES } from "../../lib/constants";

const mono = "font-['Share_Tech_Mono']";
const condensed = "font-['Barlow_Condensed']";

export function HomeScreen({ 
  onStartTracking, 
  onChangeProgram, 
  onLogout 
}: { 
  onStartTracking: () => void; 
  onChangeProgram: () => void;
  onLogout: () => void;
}) {
  const { currentUser, userProfile } = useAuth();
  const [recentWorkouts, setRecentWorkouts] = useState<WorkoutData[]>([]);
  const [loadingWorkouts, setLoadingWorkouts] = useState(true);

  useEffect(() => {
    if (currentUser) {
      setLoadingWorkouts(true);
      getWorkouts(currentUser.uid, 5)
        .then(setRecentWorkouts)
        .catch(err => console.error("Failed to load workouts:", err))
        .finally(() => setLoadingWorkouts(false));
    }
  }, [currentUser]);

  const handleLogout = async () => {
    try {
      await logoutUser();
      toast.success("LOGGED OUT", {
        description: "Session terminated.",
        style: { background: "#0a0a0a", border: "1px solid #00FF66", color: "#00FF66" },
      });
      onLogout();
    } catch (err) {
      toast.error("LOGOUT FAILED", {
        style: { background: "#0a0a0a", border: "1px solid #ff3333", color: "#ff3333" },
      });
    }
  };

  const profile = userProfile;
  const displayName = profile
    ? `${profile.firstName.toUpperCase()} ${profile.lastName.toUpperCase()}`
    : "ATHLETE";
  const shortName = profile
    ? `${profile.lastName.toUpperCase()}, ${profile.firstName.charAt(0).toUpperCase()}.`
    : "ATHLETE";
  const level = profile?.level ?? 1;
  const xp = profile?.xp ?? 0;
  const xpForNext = 1000;
  const xpBase = (level - 1) * 1000;
  const xpCurrentLevel = Math.max(0, xp - xpBase);
  const xpPercent = Math.min(100, (xpCurrentLevel / xpForNext) * 100);
  const ovr = profile?.overallRating ?? 50;
  const streak = profile?.streak ?? 0;
  const rank = profile?.rank ?? 999;
  const primaryProgram = profile?.primaryProgram || "strength";
  const primarySubProgram = profile?.primarySubProgram || "weight-gain";

  const activeModeObj = WORKOUT_MODES.find(m => m.id === primaryProgram);
  const activeSubRouteObj = activeModeObj?.subRoutes.find(r => r.id === primarySubProgram);
  const modeColor = activeModeObj?.color || "#00FF66";
  const ProgramIcon = activeModeObj?.icon || Shield;

  // Find next unlock
  let nextUnlockLabel = "MAX LEVEL";
  let nextUnlockLevel = 99;
  if (level < 3) { nextUnlockLevel = 3; nextUnlockLabel = primaryProgram === "strength" ? "HYPERTROPHY" : primaryProgram === "cardio" ? "SPRINT MODE" : primaryProgram === "hiit" ? "LACTIC BUFFER" : "DEEP STRETCH"; }
  else if (level < 5) { nextUnlockLevel = 5; nextUnlockLabel = "POWER SURGE"; } // Fallbacks can be dynamic, but let's keep it simple
  else if (level < 8) { nextUnlockLevel = 8; nextUnlockLabel = "GOLD TIER"; }

  const stats = [
    { label: "Pace", abbr: "PAC", value: profile?.stats.pace ?? 50, icon: Wind, color: "#00FF66" },
    { label: "Strength", abbr: "STR", value: profile?.stats.strength ?? 50, icon: Shield, color: "#FFD700" },
    { label: "Agility", abbr: "AGI", value: profile?.stats.agility ?? 50, icon: Zap, color: "#00ccff" },
    { label: "Focus", abbr: "FOC", value: profile?.stats.focus ?? 50, icon: Eye, color: "#cc00ff" },
  ];

  const totalSessions = profile?.totalSessions ?? 0;
  const totalKm = profile?.totalKm ?? 0;
  const totalCalories = profile?.totalCalories ?? 0;

  const formatNumber = (n: number) => {
    if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
    return n.toLocaleString();
  };

  return (
    <div className="flex flex-col min-h-full bg-black overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-10 pb-4 border-b border-[#1a1a1a]">
        <div>
          <p className={`${mono} text-[10px] text-[#fff] tracking-widest`}>// ATHLETE PROFILE</p>
          <h2 className={`${condensed} text-2xl font-black text-white tracking-wide`}>{displayName}</h2>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-[#00FF66] animate-pulse" />
              <span className={`${mono} text-[9px] text-[#00FF66] tracking-widest`}>ONLINE</span>
            </div>
            <button onClick={handleLogout} className="p-1 hover:bg-[#1a1a1a] transition-colors" title="Logout">
              <LogOut size={14} className="text-[#fff] hover:text-[#ff3333] transition-colors" />
            </button>
          </div>
          <span className={`${mono} text-[9px] text-[#fff]`}>@{profile?.username || "callsign"}</span>
        </div>
      </div>

      {/* Athletic Card */}
      <div className="px-4 py-5">
        <div className="relative border-2 bg-[#0a0a0a] overflow-hidden transition-colors"
          style={{ borderColor: modeColor, boxShadow: `0 0 50px ${modeColor}25, inset 0 0 30px ${modeColor}05` }}>
          <div className="px-4 py-1 flex items-center justify-between" style={{ backgroundColor: modeColor }}>
            <span className={`${mono} text-black text-[10px] tracking-widest font-bold`}>PRIME // ATHLETIC CARD</span>
            <span className={`${mono} text-black text-[10px]`}>LV.{level} // #{String(rank).padStart(4, "0")}</span>
          </div>
          <div className="p-4 flex gap-4">
            <div className="flex flex-col items-center gap-2 flex-shrink-0">
              <div className="relative w-[90px] h-[110px] border border-[#333] overflow-hidden bg-[#111]">
                <img src="https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=180&h=220&fit=crop&auto=format"
                  alt="Athlete profile" className="w-full h-full object-cover" />
                <div className="absolute top-1 left-1 bg-[#FFD700] px-1 py-0.5 flex flex-col items-center leading-none"
                  style={{ boxShadow: "2px 2px 0 #000" }}>
                  <span className={`${mono} text-black text-[8px] font-bold tracking-widest`}>OVR</span>
                  <span className={`${condensed} text-black text-xl font-black leading-none`}>{ovr}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1 justify-center w-[90px]">
                <span className={`${mono} text-[8px] border px-1 py-0.5 tracking-wider`}
                  style={{ color: modeColor, borderColor: modeColor }}>
                  {activeModeObj?.label || "PROG"}
                </span>
              </div>
            </div>
            <div className="flex-1 flex flex-col gap-2">
              <div className="flex items-baseline gap-2 mb-1">
                <span className={`${condensed} text-white font-black text-lg tracking-wide leading-none`}>{shortName}</span>
              </div>
              <div className="mb-2">
                <div className="flex justify-between mb-1">
                  <span className={`${mono} text-[9px] text-[#fff] tracking-widest`}>XP PROGRESS</span>
                  <span className={`${mono} text-[9px] text-[#FFD700]`}>{xpCurrentLevel} / {xpForNext}</span>
                </div>
                <div className="h-[6px] bg-[#1a1a1a] border border-[#333]">
                  <motion.div className="h-full bg-[#FFD700]" initial={{ width: 0 }} animate={{ width: `${xpPercent}%` }}
                    transition={{ duration: 1.2, ease: "easeOut" }} />
                </div>
              </div>
              {stats.map(s => <StatBar key={s.abbr} {...s} />)}
              
              <div className="mt-1 border border-[#333] bg-[#111] p-1.5 flex items-center justify-between">
                <span className={`${mono} text-[8px] text-[#ccc]`}>NEXT UNLOCK @ LV.{nextUnlockLevel}</span>
                <span className={`${mono} text-[8px] text-[#FFD700] tracking-widest`}>{nextUnlockLabel}</span>
              </div>
            </div>
          </div>
          <div className="border-t border-[#1a1a1a] px-4 py-2 flex items-center justify-between bg-[#050505]">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <Trophy size={10} className="text-[#FFD700]" />
                <span className={`${mono} text-[9px] text-[#FFD700]`}>RANK #{rank}</span>
              </div>
              <div className="flex items-center gap-1">
                <Star size={10} className="text-[#00FF66]" />
                <span className={`${mono} text-[9px] text-[#00FF66]`}>STREAK: {streak}D</span>
              </div>
            </div>
            <span className={`${mono} text-[9px] text-[#ccc]`}>PRIME-AUTH-2024</span>
          </div>
        </div>
      </div>

      {/* Program Quick Select */}
      <div className="px-4 mb-4">
        <div className="border border-[#1a1a1a] bg-[#0a0a0a] p-3 flex items-center justify-between relative overflow-hidden group">
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundColor: modeColor }} />
          <div className="flex items-center gap-3 relative z-10">
            <div className="w-10 h-10 border-2 flex items-center justify-center flex-shrink-0" style={{ borderColor: modeColor, backgroundColor: `${modeColor}15` }}>
              <ProgramIcon size={20} style={{ color: modeColor }} />
            </div>
            <div className="flex flex-col">
              <span className={`${mono} text-[8px] text-[#fff] tracking-widest`}>// ACTIVE PROGRAM</span>
              <span className={`${condensed} text-base font-bold tracking-wider`} style={{ color: modeColor }}>
                {activeSubRouteObj?.label || "SELECT PROGRAM"}
              </span>
            </div>
          </div>
          <button onClick={onChangeProgram} className="p-2 border border-[#333] hover:border-[#fff] transition-colors relative z-10 flex items-center gap-2">
            <span className={`${mono} text-[9px] text-[#fff]`}>SWITCH</span>
            <Settings2 size={12} className="text-[#fff]" />
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="px-4 grid grid-cols-3 gap-2 mb-5">
        {[
          { label: "SESSIONS", value: formatNumber(totalSessions), sub: "THIS SEASON" },
          { label: "TOTAL KM", value: formatNumber(totalKm), sub: "ALL-TIME" },
          { label: "KCAL", value: formatNumber(totalCalories), sub: "BURNED" },
        ].map(({ label, value, sub }) => (
          <div key={label} className="border border-[#222] bg-[#0a0a0a] p-3 flex flex-col items-center">
            <span className={`${mono} text-[8px] text-[#fff] tracking-widest mb-1`}>{label}</span>
            <span className={`${condensed} text-xl font-black text-white`}>{value}</span>
            <span className={`${mono} text-[8px] text-[#e0e0e0]`}>{sub}</span>
          </div>
        ))}
      </div>

      {/* Start Workout CTA */}
      <div className="px-4 pb-8 mt-auto">
        <div className="mb-2 text-center">
          <span className={`${mono} text-[9px] text-[#FFD700] tracking-widest uppercase`}>
            &gt; LOG SESSIONS TO BOOST OVR & LEVEL UP &lt;
          </span>
        </div>
        <motion.button onClick={onStartTracking} whileTap={{ scale: 0.97 }}
          className="w-full h-20 border-2 flex items-center justify-between px-6 relative overflow-hidden"
          style={{ backgroundColor: modeColor, borderColor: modeColor, boxShadow: `0 0 40px ${modeColor}55` }}>
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: "repeating-linear-gradient(45deg, #000 0, #000 1px, transparent 0, transparent 50%)", backgroundSize: "8px 8px" }} />
          <div className="flex flex-col items-start relative z-10">
            <span className={`${mono} text-black text-[9px] tracking-widest font-bold`}>// ONE-TAP START</span>
            <span className={`${condensed} text-black text-3xl font-black tracking-wider leading-none`}>TRACK SESSION</span>
          </div>
          <div className="relative z-10 flex items-center gap-2">
            <Play size={32} className="text-black" fill="black" />
          </div>
        </motion.button>
      </div>
    </div>
  );
}
