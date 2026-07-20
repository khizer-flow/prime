import { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  Zap, Shield, Wind, Activity, Trophy, Star,
  Lock, CheckCircle, Users, ArrowUp,
  BarChart2, Home,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { getLeaderboard, type LeaderboardEntry } from "../../lib/leaderboardService";
import type { WorkoutSummary } from "./TrackingScreen";

const mono = "font-['Share_Tech_Mono']";
const condensed = "font-['Barlow_Condensed']";

interface SkillNode {
  id: number; label: string; sublabel: string;
  x: number; y: number; unlocked: boolean; active: boolean; parentIds: number[];
}

export function RewardsScreen({ onHome, workoutSummary }: { onHome: () => void; workoutSummary: WorkoutSummary | null }) {
  const { currentUser, userProfile } = useAuth();
  const [xpAnimated, setXpAnimated] = useState(0);
  const [selectedNode, setSelectedNode] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"tree" | "leaderboard">("tree");
  const [leaderboard, setLeaderboard] = useState<(LeaderboardEntry & { isMe?: boolean })[]>([]);
  const [loadingLB, setLoadingLB] = useState(true);

  const xpEarned = workoutSummary?.xpEarned ?? 500;
  const duration = workoutSummary?.durationFormatted ?? "01:12:40";
  const avgPower = workoutSummary?.avgPower ?? 287;
  const calories = workoutSummary?.calories ?? 842;
  const peakRpm = workoutSummary?.peakRpm ?? 194;
  const prevLevel = userProfile ? Math.max(1, userProfile.level - 1) : 17;
  const currLevel = userProfile?.level ?? 18;

  useEffect(() => {
    const target = xpEarned; let current = 0; const step = target / 60;
    const iv = setInterval(() => {
      current = Math.min(current + step, target);
      setXpAnimated(Math.floor(current));
      if (current >= target) clearInterval(iv);
    }, 16);
    return () => clearInterval(iv);
  }, [xpEarned]);

  // Load leaderboard
  useEffect(() => {
    setLoadingLB(true);
    getLeaderboard(50)
      .then(entries => {
        // Mark current user
        const withMe = entries.map(e => ({
          ...e,
          isMe: e.uid === currentUser?.uid,
        }));
        setLeaderboard(withMe);
      })
      .catch(err => console.error("Failed to load leaderboard:", err))
      .finally(() => setLoadingLB(false));
  }, [currentUser]);

  // Build skill nodes from user profile or defaults
  const defaultNodes: SkillNode[] = [
    { id: 1, label: "IRON CORE", sublabel: "Endurance +5", x: 50, y: 10, unlocked: true, active: true, parentIds: [] },
    { id: 2, label: "SPRINT MODE", sublabel: "PAC +8", x: 20, y: 32, unlocked: false, active: false, parentIds: [1] },
    { id: 3, label: "POWER SURGE", sublabel: "STR +10", x: 80, y: 32, unlocked: false, active: false, parentIds: [1] },
    { id: 4, label: "APEX RUNNER", sublabel: "Unlock: Gold Kit", x: 10, y: 58, unlocked: false, active: false, parentIds: [2] },
    { id: 5, label: "GHOST PACE", sublabel: "Stealth Mode", x: 35, y: 58, unlocked: false, active: false, parentIds: [2] },
    { id: 6, label: "WAR MACHINE", sublabel: "STR +15", x: 65, y: 58, unlocked: false, active: false, parentIds: [3] },
    { id: 7, label: "OVERLOAD", sublabel: "Unlock: Red Card", x: 90, y: 58, unlocked: false, active: false, parentIds: [3] },
    { id: 8, label: "DISTRICT KING", sublabel: "League Rank: GOLD", x: 50, y: 82, unlocked: false, active: false, parentIds: [5, 6] },
  ];

  const skillNodes: SkillNode[] = defaultNodes.map(node => {
    const profileNode = userProfile?.skillNodes?.[String(node.id)];
    if (profileNode) {
      return { ...node, unlocked: profileNode.unlocked, active: profileNode.active };
    }
    return node;
  });

  const unlockedCount = skillNodes.filter(n => n.unlocked).length;

  const getNodeColor = (node: SkillNode) => node.active ? "#00FF66" : node.unlocked ? "#FFD700" : "#333";

  return (
    <div className="flex flex-col min-h-full bg-black overflow-y-auto">
      {/* Header */}
      <div className="relative px-5 pt-10 pb-6 border-b-2 border-[#FFD700] overflow-hidden">
        <div className="absolute inset-0 opacity-5"
          style={{ backgroundImage: "radial-gradient(circle at 50% 50%, #FFD700 0%, transparent 70%)" }} />
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <span className={`${mono} text-[#FFD700] text-[9px] tracking-[0.4em]`}>// SESSION_COMPLETE</span>
          </div>
          <div className={`${condensed} text-4xl font-black text-white leading-none mb-1`}>QUEST<br />COMPLETED</div>
          <div className="flex items-center gap-3 mt-3">
            <div className="bg-[#FFD700] px-4 py-2 flex items-center gap-2" style={{ boxShadow: "3px 3px 0 rgba(255,215,0,0.3)" }}>
              <Zap size={16} className="text-black" fill="black" />
              <span className={`${condensed} text-black text-2xl font-black`}>+{xpAnimated} BASE XP</span>
            </div>
            <div className="border border-[#333] px-3 py-2">
              <span className={`${mono} text-white text-sm font-bold`}>LV.{prevLevel} → {currLevel}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Workout Stats */}
      <div className="grid grid-cols-2 border-b border-[#1a1a1a]">
        {[
          { label: "DURATION", value: duration, icon: Activity },
          { label: "AVG POWER", value: `${avgPower}W`, icon: Zap },
          { label: "CALORIES", value: `${calories} KCAL`, icon: Shield },
          { label: "PEAK RPM", value: `${peakRpm} RPM`, icon: Wind },
        ].map(({ label, value, icon: Icon }, i) => (
          <div key={i} className={`flex flex-col px-4 py-4 ${i % 2 === 0 ? "border-r" : ""} ${i < 2 ? "border-b" : ""} border-[#1a1a1a]`}>
            <div className="flex items-center gap-2 mb-1">
              <Icon size={10} className="text-[#555]" />
              <span className={`${mono} text-[9px] text-[#555] tracking-widest`}>{label}</span>
            </div>
            <span className={`${condensed} text-xl font-black text-white`}>{value}</span>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#1a1a1a]">
        {(["tree", "leaderboard"] as const).map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`flex-1 py-3 flex items-center justify-center gap-2 transition-colors ${activeTab === tab ? "bg-[#0a0a0a] border-b-2 border-[#00FF66]" : ""}`}>
            {tab === "tree" ? <BarChart2 size={12} /> : <Users size={12} />}
            <span className={`${mono} text-[10px] tracking-widest ${activeTab === tab ? "text-[#00FF66]" : "text-[#555]"}`}>
              {tab === "tree" ? "SKILL TREE" : "LEADERBOARD"}
            </span>
          </button>
        ))}
      </div>

      {/* Skill Tree Tab */}
      {activeTab === "tree" && (
        <div className="px-4 py-5">
          <div className="flex items-center justify-between mb-4">
            <span className={`${mono} text-[#555] text-[9px] tracking-widest`}>// RPG PROGRESSION TREE</span>
            <span className={`${mono} text-[9px] text-[#FFD700]`}>{unlockedCount}/8 UNLOCKED</span>
          </div>
          <div className="border border-[#1a1a1a] bg-[#050505] relative overflow-hidden" style={{ height: "340px" }}>
            <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0">
              {skillNodes.map(node => node.parentIds.map(pid => {
                const parent = skillNodes.find(n => n.id === pid);
                if (!parent) return null;
                return <line key={`${pid}-${node.id}`} x1={`${parent.x}%`} y1={`${parent.y + 5}%`}
                  x2={`${node.x}%`} y2={`${node.y - 4}%`}
                  stroke={node.unlocked ? "#333" : "#1a1a1a"} strokeWidth="0.5"
                  strokeDasharray={node.unlocked ? "none" : "2,2"} />;
              }))}
            </svg>
            {skillNodes.map(node => {
              const color = getNodeColor(node);
              const isSelected = selectedNode === node.id;
              return (
                <button key={node.id} onClick={() => setSelectedNode(isSelected ? null : node.id)}
                  className="absolute flex flex-col items-center"
                  style={{ left: `${node.x}%`, top: `${node.y}%`, transform: "translate(-50%, -50%)" }}>
                  <div className="w-8 h-8 border-2 flex items-center justify-center relative"
                    style={{ borderColor: color, backgroundColor: node.active ? "rgba(0,255,102,0.1)" : "transparent", boxShadow: node.active ? `0 0 12px ${color}` : "none" }}>
                    {!node.unlocked ? <Lock size={10} style={{ color }} />
                      : node.active ? <CheckCircle size={12} style={{ color }} />
                        : <Star size={10} style={{ color }} />}
                    {isSelected && (
                      <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 bg-[#0a0a0a] border border-[#333] px-2 py-1 z-20 whitespace-nowrap w-24 text-left">
                        <div className={`${mono} text-[8px] font-bold`} style={{ color }}>{node.label}</div>
                        <div className={`${mono} text-[7px] text-[#555]`}>{node.sublabel}</div>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
          <p className={`${mono} text-[9px] text-[#444] mt-2 text-center`}>TAP NODE TO INSPECT // LOCKED NODES REQUIRE BRANCH COMPLETION</p>
        </div>
      )}

      {/* Leaderboard Tab */}
      {activeTab === "leaderboard" && (
        <div className="px-4 py-5">
          <div className="flex items-center justify-between mb-4">
            <span className={`${mono} text-[#555] text-[9px] tracking-widest`}>// GLOBAL RANKINGS</span>
            <span className={`${mono} text-[9px] text-[#00FF66]`}>PRIME NETWORK</span>
          </div>
          {loadingLB ? (
            <div className="border border-[#1a1a1a] bg-[#0a0a0a] px-4 py-8 flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-[#00FF66] border-t-transparent rounded-full animate-spin mr-3" />
              <span className={`${mono} text-[10px] text-[#555] tracking-widest`}>LOADING RANKINGS...</span>
            </div>
          ) : leaderboard.length === 0 ? (
            <div className="border border-[#1a1a1a] bg-[#0a0a0a] px-4 py-8 flex flex-col items-center gap-2">
              <Users size={20} className="text-[#333]" />
              <span className={`${mono} text-[10px] text-[#444] tracking-widest text-center`}>
                NO RANKINGS YET<br />COMPLETE MORE WORKOUTS TO CLIMB
              </span>
            </div>
          ) : (
            <div className="flex flex-col">
              {leaderboard.map((entry, i) => {
                const isTop3 = entry.rank <= 3;
                const deltaColor = entry.delta.startsWith("+") && entry.delta !== "+0" ? "#00FF66" : entry.delta.startsWith("-") ? "#ff3333" : "#555";
                return (
                  <div key={i} className={`flex items-center gap-3 px-4 py-3 border-b transition-colors ${entry.isMe ? "border-[#00FF66] bg-[#001a0a]" : "border-[#1a1a1a] bg-transparent"}`}>
                    <span className={`${mono} w-8 font-bold text-sm flex-shrink-0`} style={{ color: isTop3 ? "#FFD700" : entry.isMe ? "#00FF66" : "#555" }}>#{entry.rank}</span>
                    <span className="text-base flex-shrink-0">{entry.badge}</span>
                    <span className={`${condensed} text-sm font-bold flex-1 ${entry.isMe ? "text-white" : "text-[#888]"}`}>
                      {entry.name}
                      {entry.isMe && <span className={`${mono} text-[8px] text-[#00FF66] ml-2`}>YOU</span>}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className={`${mono} text-xs text-[#555]`}>{entry.xp.toLocaleString()} XP</span>
                      <div className="flex items-center gap-0.5">
                        {entry.delta !== "+0" && entry.delta !== "" && (
                          <ArrowUp size={8} style={{ color: deltaColor, transform: entry.delta.startsWith("-") ? "rotate(180deg)" : "none" }} />
                        )}
                        <span className={`${mono} text-[9px]`} style={{ color: deltaColor }}>{entry.delta}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Back Button */}
      <div className="px-4 pb-10 mt-auto pt-4">
        <motion.button onClick={onHome} whileTap={{ scale: 0.97 }}
          className="w-full h-16 border-2 border-[#00FF66] bg-transparent flex items-center justify-between px-6">
          <span className={`${condensed} text-[#00FF66] text-xl font-black tracking-wider`}>BACK TO DASHBOARD</span>
          <Home size={22} className="text-[#00FF66]" />
        </motion.button>
      </div>
    </div>
  );
}
