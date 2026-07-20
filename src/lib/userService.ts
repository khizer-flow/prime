import {
  doc, setDoc, getDoc, updateDoc, serverTimestamp,
  type DocumentData,
} from "firebase/firestore";
import { db } from "./firebase";

// ─── Types ───────────────────────────────────────────────────────────────────
export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  dob: string;
  selectedSports: string[];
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
    selectedSports: string[];
  }
): Promise<void> {
  const profile: Omit<UserProfile, "createdAt"> & { createdAt: unknown } = {
    ...data,
    xp: 0,
    level: 1,
    overallRating: 60,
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

// ─── Update Stats After Workout ──────────────────────────────────────────────
export async function updateStatsAfterWorkout(
  uid: string,
  workoutData: {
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

  // Slightly boost stats based on workout
  const statBoost = Math.min(2, Math.floor(workoutData.durationSeconds / 600));
  const newStats = {
    pace: Math.min(99, profile.stats.pace + statBoost),
    strength: Math.min(99, profile.stats.strength + Math.floor(statBoost * 0.8)),
    agility: Math.min(99, profile.stats.agility + Math.floor(statBoost * 0.6)),
    focus: Math.min(99, profile.stats.focus + Math.floor(statBoost * 0.5)),
  };

  const newOverall = Math.round(
    (newStats.pace + newStats.strength + newStats.agility + newStats.focus) / 4
  );

  // Unlock skill nodes based on level
  const skillNodes = { ...profile.skillNodes };
  if (newLevel >= 3 && skillNodes["2"]) {
    skillNodes["2"] = { unlocked: true, active: true };
  }
  if (newLevel >= 5 && skillNodes["3"]) {
    skillNodes["3"] = { unlocked: true, active: false };
  }
  if (newLevel >= 8 && skillNodes["5"]) {
    skillNodes["5"] = { unlocked: true, active: true };
  }
  if (newLevel >= 12 && skillNodes["4"]) {
    skillNodes["4"] = { unlocked: true, active: false };
  }
  if (newLevel >= 15 && skillNodes["6"]) {
    skillNodes["6"] = { unlocked: true, active: false };
  }
  if (newLevel >= 18 && skillNodes["7"]) {
    skillNodes["7"] = { unlocked: true, active: false };
  }
  if (newLevel >= 22 && skillNodes["8"]) {
    skillNodes["8"] = { unlocked: true, active: false };
  }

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
