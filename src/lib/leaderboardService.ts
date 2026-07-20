import {
  collection, doc, setDoc, getDocs, query, orderBy, limit as fsLimit,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";

// ─── Types ───────────────────────────────────────────────────────────────────
export interface LeaderboardEntry {
  uid: string;
  name: string;
  username: string;
  xp: number;
  rank: number;
  delta: string;
  badge: string;
}

// ─── Update Leaderboard Entry ────────────────────────────────────────────────
export async function updateLeaderboardEntry(
  uid: string,
  data: {
    name: string;
    username: string;
    xp: number;
  }
): Promise<void> {
  await setDoc(doc(db, "leaderboard", uid), {
    ...data,
    uid,
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

// ─── Get Leaderboard ─────────────────────────────────────────────────────────
export async function getLeaderboard(count: number = 50): Promise<LeaderboardEntry[]> {
  const lbRef = collection(db, "leaderboard");
  const q = query(lbRef, orderBy("xp", "desc"), fsLimit(count));
  const snap = await getDocs(q);

  const badges = ["👑", "⚡", "🔥"];

  return snap.docs.map((d, i) => {
    const data = d.data();
    return {
      uid: d.id,
      name: data.name || "UNKNOWN",
      username: data.username || "",
      xp: data.xp || 0,
      rank: i + 1,
      delta: "+0",
      badge: i < 3 ? badges[i] : "▲",
    };
  });
}
