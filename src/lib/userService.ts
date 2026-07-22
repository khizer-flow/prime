import {
  doc, setDoc, getDoc, updateDoc, serverTimestamp,
  type DocumentData,
} from "firebase/firestore";
import { db } from "./firebase";

// ─── Types ───────────────────────────────────────────────────────────────────
export interface SkillNode {
  id: number;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  parentIds: number[];
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  dob: string;
  primaryProgram: string;
  primarySubProgram: string;
  xp: number;
  level: number;
  overallRating: number;
  stats: {
    pace: number;
    strength: number;
    agility: number;
    focus: number;
  };
  streak: number;
  rank: number;
  totalSessions: number;
  totalKm: number;
  totalCalories: number;
  skillNodes: Record<string, { unlocked: boolean; active: boolean }>;
  createdAt?: unknown;
}

// ─── Tailored Skill Tree Blueprints ──────────────────────────────────────────

export const SKILL_TREES: Record<string, SkillNode[]> = {
  strength: [
    { id: 1, label: "IRON CORE", sublabel: "STR +5", x: 50, y: 10, parentIds: [] },
    { id: 2, label: "HYPERTROPHY", sublabel: "Volume +8", x: 20, y: 32, parentIds: [1] },
    { id: 3, label: "1RM BOOSTER", sublabel: "STR +10", x: 80, y: 32, parentIds: [1] },
    { id: 4, label: "TITAN GRIP", sublabel: "Unlock: Gold Kit", x: 10, y: 58, parentIds: [2] },
    { id: 5, label: "ANABOLIC", sublabel: "Recovery +", x: 35, y: 58, parentIds: [2] },
    { id: 6, label: "POWERLIFTER", sublabel: "STR +15", x: 65, y: 58, parentIds: [3] },
    { id: 7, label: "BEAST MODE", sublabel: "Unlock: Red Card", x: 90, y: 58, parentIds: [3] },
    { id: 8, label: "OLYMPIAN", sublabel: "League Rank: GOLD", x: 50, y: 82, parentIds: [5, 6] },
  ],
  cardio: [
    { id: 1, label: "LUNG CAPACITY", sublabel: "Stamina +5", x: 50, y: 10, parentIds: [] },
    { id: 2, label: "SPRINT MODE", sublabel: "PAC +8", x: 20, y: 32, parentIds: [1] },
    { id: 3, label: "ENDURANCE", sublabel: "PAC +10", x: 80, y: 32, parentIds: [1] },
    { id: 4, label: "APEX RUNNER", sublabel: "Unlock: Gold Kit", x: 10, y: 58, parentIds: [2] },
    { id: 5, label: "GHOST PACE", sublabel: "Stealth Mode", x: 35, y: 58, parentIds: [2] },
    { id: 6, label: "MARATHONER", sublabel: "PAC +15", x: 65, y: 58, parentIds: [3] },
    { id: 7, label: "OVERLOAD", sublabel: "Unlock: Red Card", x: 90, y: 58, parentIds: [3] },
    { id: 8, label: "DISTRICT KING", sublabel: "League Rank: GOLD", x: 50, y: 82, parentIds: [5, 6] },
  ],
  hiit: [
    { id: 1, label: "FAST TWITCH", sublabel: "AGI +5", x: 50, y: 10, parentIds: [] },
    { id: 2, label: "LACTIC BUFFER", sublabel: "Recovery +8", x: 20, y: 32, parentIds: [1] },
    { id: 3, label: "EXPLOSIVE", sublabel: "AGI +10", x: 80, y: 32, parentIds: [1] },
    { id: 4, label: "CIRCUIT KING", sublabel: "Unlock: Gold Kit", x: 10, y: 58, parentIds: [2] },
    { id: 5, label: "AFTERBURN", sublabel: "Metabolism +", x: 35, y: 58, parentIds: [2] },
    { id: 6, label: "TABATA GOD", sublabel: "AGI +15", x: 65, y: 58, parentIds: [3] },
    { id: 7, label: "RELENTLESS", sublabel: "Unlock: Red Card", x: 90, y: 58, parentIds: [3] },
    { id: 8, label: "APEX PREDATOR", sublabel: "League Rank: GOLD", x: 50, y: 82, parentIds: [5, 6] },
  ],
  flexibility: [
    { id: 1, label: "FLUID MOTION", sublabel: "AGI +5", x: 50, y: 10, parentIds: [] },
    { id: 2, label: "DEEP STRETCH", sublabel: "Mobility +8", x: 20, y: 32, parentIds: [1] },
    { id: 3, label: "ZEN FOCUS", sublabel: "FOC +10", x: 80, y: 32, parentIds: [1] },
    { id: 4, label: "YOGI MASTER", sublabel: "Unlock: Gold Kit", x: 10, y: 58, parentIds: [2] },
    { id: 5, label: "SUPPLE LEOPARD", sublabel: "Recovery +", x: 35, y: 58, parentIds: [2] },
    { id: 6, label: "IRON MIND", sublabel: "FOC +15", x: 65, y: 58, parentIds: [3] },
    { id: 7, label: "NIRVANA", sublabel: "Unlock: Red Card", x: 90, y: 58, parentIds: [3] },
    { id: 8, label: "TRANSCENDENCE", sublabel: "League Rank: GOLD", x: 50, y: 82, parentIds: [5, 6] },
  ]
};

const defaultSkillNodes: Record<string, { unlocked: boolean; active: boolean }> = {
  "1": { unlocked: true, active: true },
  "2": { unlocked: false, active: false },
  "3": { unlocked: false, active: false },
  "4": { unlocked: false, active: false },
  "5": { unlocked: false, active: false },
  "6": { unlocked: false, active: false },
  "7": { unlocked: false, active: false },
  "8": { unlocked: false, active: false },
};

// ─── Create User Profile ─────────────────────────────────────────────────────
export async function createUserProfile(
  uid: string,
  data: {
    firstName: string;
    lastName: string;
    email: string;
    username: string;
    dob: string;
    primaryProgram: string;
    primarySubProgram: string;
  }
): Promise<void> {
  const profile: Omit<UserProfile, "createdAt"> & { createdAt: unknown } = {
    ...data,
    xp: 0,
    level: 1,
    overallRating: 50, // Starting OVR
    stats: { pace: 50, strength: 50, agility: 50, focus: 50 },
    streak: 0,
    rank: 999,
    totalSessions: 0,
    totalKm: 0,
    totalCalories: 0,
    skillNodes: defaultSkillNodes,
    createdAt: serverTimestamp(),
  };
  await setDoc(doc(db, "users", uid), profile);
}

// ─── Get User Profile ────────────────────────────────────────────────────────
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, "users", uid));
  if (!snap.exists()) return null;
  return snap.data() as UserProfile;
}

// ─── Update User Profile ─────────────────────────────────────────────────────
export async function updateUserProfile(
  uid: string,
  data: Partial<DocumentData>
): Promise<void> {
  await updateDoc(doc(db, "users", uid), data);
}

// ─── Dynamic OVR Calculation ─────────────────────────────────────────────────
export function calculateOVR(stats: { pace: number, strength: number, agility: number, focus: number }, primaryProgram: string): number {
  let ovr = 50;
  if (primaryProgram === "strength") {
    // Powerlifter OVR is heavily weighted on Strength
    ovr = (stats.strength * 0.6) + (stats.focus * 0.2) + (stats.agility * 0.1) + (stats.pace * 0.1);
  } else if (primaryProgram === "cardio") {
    ovr = (stats.pace * 0.6) + (stats.focus * 0.2) + (stats.agility * 0.1) + (stats.strength * 0.1);
  } else if (primaryProgram === "hiit") {
    ovr = (stats.agility * 0.5) + (stats.pace * 0.3) + (stats.strength * 0.1) + (stats.focus * 0.1);
  } else if (primaryProgram === "flexibility") {
    ovr = (stats.agility * 0.5) + (stats.focus * 0.3) + (stats.pace * 0.1) + (stats.strength * 0.1);
  } else {
    ovr = (stats.pace + stats.strength + stats.agility + stats.focus) / 4;
  }
  return Math.round(ovr);
}

// ─── Update Stats After Workout ──────────────────────────────────────────────
export async function updateStatsAfterWorkout(
  uid: string,
  workoutData: {
    mode?: string;
    durationSeconds: number;
    calories: number;
    avgPower: number;
    xpEarned: number;
    distanceKm: number;
  }
): Promise<void> {
  const profile = await getUserProfile(uid);
  if (!profile) return;

  const newXp = profile.xp + workoutData.xpEarned;
  const newLevel = Math.floor(newXp / 1000) + 1;
  const newSessions = profile.totalSessions + 1;
  const newKm = profile.totalKm + workoutData.distanceKm;
  const newCalories = profile.totalCalories + workoutData.calories;

  // Base stat boost based on duration
  const statBoost = Math.min(3, Math.max(1, Math.floor(workoutData.durationSeconds / 600)));
  
  // Dynamic stat logic: only boost stats relevant to the workout mode completed
  const mode = workoutData.mode || profile.primaryProgram;
  
  const newStats = { ...profile.stats };
  
  if (mode === "strength") {
    newStats.strength = Math.min(99, newStats.strength + statBoost);
    newStats.focus = Math.min(99, newStats.focus + Math.ceil(statBoost * 0.5));
  } else if (mode === "cardio") {
    newStats.pace = Math.min(99, newStats.pace + statBoost);
    newStats.focus = Math.min(99, newStats.focus + Math.ceil(statBoost * 0.5));
  } else if (mode === "hiit") {
    newStats.agility = Math.min(99, newStats.agility + statBoost);
    newStats.pace = Math.min(99, newStats.pace + Math.ceil(statBoost * 0.5));
  } else if (mode === "flexibility") {
    newStats.agility = Math.min(99, newStats.agility + statBoost);
    newStats.focus = Math.min(99, newStats.focus + Math.ceil(statBoost * 0.5));
  } else {
    // Generic - Boost everything slightly so no one gets stuck
    newStats.pace = Math.min(99, newStats.pace + Math.ceil(statBoost * 0.5));
    newStats.strength = Math.min(99, newStats.strength + Math.ceil(statBoost * 0.5));
    newStats.agility = Math.min(99, newStats.agility + Math.ceil(statBoost * 0.5));
    newStats.focus = Math.min(99, newStats.focus + Math.ceil(statBoost * 0.5));
  }

  // Calculate new dynamically weighted OVR
  const newOverall = calculateOVR(newStats, profile.primaryProgram);

  // Unlock skill nodes based on level (same tier logic, but affects the active tree)
  const skillNodes = { ...profile.skillNodes };
  if (newLevel >= 3 && skillNodes["2"]) skillNodes["2"] = { unlocked: true, active: true };
  if (newLevel >= 5 && skillNodes["3"]) skillNodes["3"] = { unlocked: true, active: false };
  if (newLevel >= 8 && skillNodes["5"]) skillNodes["5"] = { unlocked: true, active: true };
  if (newLevel >= 12 && skillNodes["4"]) skillNodes["4"] = { unlocked: true, active: false };
  if (newLevel >= 15 && skillNodes["6"]) skillNodes["6"] = { unlocked: true, active: false };
  if (newLevel >= 18 && skillNodes["7"]) skillNodes["7"] = { unlocked: true, active: false };
  if (newLevel >= 22 && skillNodes["8"]) skillNodes["8"] = { unlocked: true, active: false };

  await updateUserProfile(uid, {
    xp: newXp,
    level: newLevel,
    overallRating: newOverall,
    stats: newStats,
    streak: profile.streak + 1,
    totalSessions: newSessions,
    totalKm: newKm,
    totalCalories: newCalories,
    skillNodes,
  });
}
