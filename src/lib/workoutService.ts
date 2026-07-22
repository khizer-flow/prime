import {
  collection, addDoc, getDocs, query, orderBy, limit as fsLimit,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";

// ─── Types ───────────────────────────────────────────────────────────────────
export interface WorkoutData {
  sport: string;
  durationSeconds: number;
  durationFormatted: string;
  calories: number;
  avgPower: number;
  peakRpm: number;
  avgHeartRate: number;
  xpEarned: number;
  intensity: number;
  distanceKm: number;
  date: string;
  mode?: string;
  subRoute?: string;
  createdAt?: unknown;
}

// ─── Save Workout ────────────────────────────────────────────────────────────
export async function saveWorkout(uid: string, data: WorkoutData): Promise<string> {
  const workoutsRef = collection(db, "users", uid, "workouts");
  const docRef = await addDoc(workoutsRef, {
    ...data,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

// ─── Get Recent Workouts ─────────────────────────────────────────────────────
export async function getWorkouts(uid: string, count: number = 10): Promise<WorkoutData[]> {
  const workoutsRef = collection(db, "users", uid, "workouts");
  const q = query(workoutsRef, orderBy("createdAt", "desc"), fsLimit(count));
  const snap = await getDocs(q);
  return snap.docs.map(d => d.data() as WorkoutData);
}

// ─── Calculate XP from workout ───────────────────────────────────────────────
export function calculateXP(durationSeconds: number, intensity: number): number {
  // Base XP: 1 XP per 10 seconds
  const baseXP = Math.floor(durationSeconds / 10);
  // Intensity multiplier: 1x at 50%, 2x at 100%
  const multiplier = 0.5 + (intensity / 100);
  return Math.round(baseXP * multiplier);
}
