import { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  Wind, Shield, Zap, Eye, Activity, Trophy, Star,
  Play, LogOut, ChevronRight,
} from "lucide-react";
import { toast } from "sonner";
import { StatBar } from "../components/shared/StatBar";
import { useAuth } from "../../contexts/AuthContext";
import { getWorkouts, type WorkoutData } from "../../lib/workoutService";
import { logoutUser } from "../../lib/authService";

const mono = "font-['Share_Tech_Mono']";
const condensed = "font-['Barlow_Condensed']";

export function HomeScreen({ onStartTracking, onLogout }: { onStartTracking: () => void; onLogout: () => void }) {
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

  // Use real data from profile or fallback to defaults
  const profile = userProfile;
  const displayName = profile
    ? `${profile.firstName.toUpperCase()} ${profile.lastName.toUpperCase()}`
    : "ATHLETE";
  const shortName = profile
    ? `${profile.lastName.toUpperCase()}, ${profile.firstName.charAt(0).toUpperCase()}.`
    : "ATHLETE";
  const level = profile?.level ?? 1;
  const xp = profile?.xp ?? 0;
  const xpForNext = level * 1000;
  const xpPercent = Math.min(100, (xp / xpForNext) * 100);
  const ovr = profile?.overallRating ?? 60;
  const streak = profile?.streak ?? 0;
  const rank = profile?.rank ?? 999;

  const stats = [
    { label: "Pace", abbr: "PAC", value: profile?.stats.pace ?? 50, icon: Wind, color: "#00FF66" },
    { label: "Strength", abbr: "STR", value: profile?.stats.strength ?? 50, icon: Shield, color: "#FFD700" },
    { label: "Agility", abbr: "AGI", value: profile?.stats.agility ?? 50, icon: Zap, color: "#00ccff" },
    { label: "Focus", abbr: "FOC", value: profile?.stats.focus ?? 50, icon: Eye, color: "#cc00ff" },
  ];

  const sportTags = profile?.selectedSports?.map(s => s.substring(0, 3).toUpperCase()) ?? ["---"];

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
          <p className={`${mono} text-[10px] text-[#555] tracking-widest`}>// ATHLETE PROFILE</p>
          <h2 className={`${condensed} text-2xl font-black text-white tracking-wide`}>{displayName}</h2>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-[#00FF66] animate-pulse" />
              <span className={`${mono} text-[9px] text-[#00FF66] tracking-widest`}>ONLINE</span>
            </div>
            <button onClick={handleLogout} className="p-1 hover:bg-[#1a1a1a] transition-colors" title="Logout">
              <LogOut size={14} className="text-[#555] hover:text-[#ff3333] transition-colors" />
            </button>
          </div>
          <span className={`${mono} text-[9px] text-[#555]`}>SEASON 4 // WEEK 22</span>
        </div>
      </div>

      {/* Athletic Card */}
      <div className="px-4 py-5">
        <div className="relative border-2 border-[#00FF66] bg-[#0a0a0a] overflow-hidden"
          style={{ boxShadow: "0 0 50px rgba(0,255,102,0.15), inset 0 0 30px rgba(0,255,102,0.03)" }}>
          <div className="bg-[#00FF66] px-4 py-1 flex items-center justify-between">
            <span className={`${mono} text-black text-[10px] tracking-widest font-bold`}>PRIME // ATHLETIC CARD</span>
            <span className={`${mono} text-black text-[10px]`}>SZN.04 // #{String(rank).padStart(4, "0")}</span>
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
                {sportTags.slice(0, 3).map(s => (
                  <span key={s} className={`${mono} text-[8px] text-[#00FF66] border border-[#00FF66] px-1 py-0.5 tracking-wider`}>{s}</span>
                ))}
              </div>
            </div>
            <div className="flex-1 flex flex-col gap-2">
              <div className="flex items-baseline gap-2 mb-1">
                <span className={`${condensed} text-white font-black text-lg tracking-wide leading-none`}>{shortName}</span>
                <span className={`${mono} text-[#555] text-[9px]`}>LV.{level}</span>
              </div>
              <div className="mb-2">
                <div className="flex justify-between mb-1">
                  <span className={`${mono} text-[9px] text-[#555] tracking-widest`}>XP PROGRESS</span>
                  <span className={`${mono} text-[9px] text-[#FFD700]`}>{xp.toLocaleString()} / {xpForNext.toLocaleString()}</span>
                </div>
                <div className="h-[6px] bg-[#1a1a1a] border border-[#333]">
                  <motion.div className="h-full bg-[#FFD700]" initial={{ width: 0 }} animate={{ width: `${xpPercent}%` }}
                    transition={{ duration: 1.2, ease: "easeOut" }} />
                </div>
              </div>
              {stats.map(s => <StatBar key={s.abbr} {...s} />)}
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
            <span className={`${mono} text-[9px] text-[#333]`}>PRIME-AUTH-2024</span>
          </div>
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
            <span className={`${mono} text-[8px] text-[#555] tracking-widest mb-1`}>{label}</span>
            <span className={`${condensed} text-xl font-black text-white`}>{value}</span>
            <span className={`${mono} text-[8px] text-[#444]`}>{sub}</span>
          </div>
        ))}
      </div>

      {/* Recent Sessions */}
      <div className="px-4 mb-5">
        <div className="flex items-center justify-between mb-3">
          <span className={`${mono} text-[10px] text-[#555] tracking-widest`}>// RECENT SESSIONS</span>
          <span className={`${mono} text-[9px] text-[#00FF66]`}>VIEW ALL →</span>
        </div>
        <div className="flex flex-col gap-2">
          {loadingWorkouts ? (
            <div className="border border-[#1a1a1a] bg-[#0a0a0a] px-4 py-6 flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-[#00FF66] border-t-transparent rounded-full animate-spin mr-3" />
              <span className={`${mono} text-[10px] text-[#555] tracking-widest`}>LOADING SESSIONS...</span>
            </div>
          ) : recentWorkouts.length === 0 ? (
            <div className="border border-[#1a1a1a] bg-[#0a0a0a] px-4 py-6 flex flex-col items-center gap-2">
              <Activity size={20} className="text-[#333]" />
              <span className={`${mono} text-[10px] text-[#444] tracking-widest text-center`}>
                NO SESSIONS YET<br />START YOUR FIRST WORKOUT BELOW
              </span>
            </div>
          ) : (
            recentWorkouts.map((a, i) => (
              <div key={i} className="border border-[#1a1a1a] bg-[#0a0a0a] px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Activity size={14} className="text-[#00FF66]" />
                  <div>
                    <span className={`${condensed} text-sm font-bold text-white tracking-wide`}>{a.sport}</span>
                    <div className={`${mono} text-[9px] text-[#555]`}>{a.durationFormatted} // {a.date}</div>
                  </div>
                </div>
                <span className={`${mono} text-[10px] text-[#00FF66] font-bold`}>+{a.xpEarned} XP</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Start Workout CTA */}
      <div className="px-4 pb-8 mt-auto">
        <motion.button onClick={onStartTracking} whileTap={{ scale: 0.97 }}
          className="w-full h-20 bg-[#00FF66] border-2 border-[#00FF66] flex items-center justify-between px-6 relative overflow-hidden"
          style={{ boxShadow: "0 0 60px rgba(0,255,102,0.5), 0 0 120px rgba(0,255,102,0.2)" }}>
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: "repeating-linear-gradient(45deg, #000 0, #000 1px, transparent 0, transparent 50%)", backgroundSize: "8px 8px" }} />
          <div className="flex flex-col items-start relative z-10">
            <span className={`${mono} text-black text-[9px] tracking-widest font-bold`}>// INSTANT LAUNCH</span>
            <span className={`${condensed} text-black text-3xl font-black tracking-wider leading-none`}>START WORKOUT</span>
          </div>
          <div className="relative z-10 flex items-center gap-2">
            <Play size={32} className="text-black" fill="black" />
          </div>
        </motion.button>
      </div>
    </div>
  );
}
