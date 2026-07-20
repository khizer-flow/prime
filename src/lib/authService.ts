import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  type User,
} from "firebase/auth";
import { auth } from "./firebase";

// ─── Register ────────────────────────────────────────────────────────────────
export async function registerUser(email: string, password: string): Promise<User> {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  return cred.user;
}

// ─── Login ───────────────────────────────────────────────────────────────────
export async function loginUser(email: string, password: string): Promise<User> {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

// ─── Google Sign-In ──────────────────────────────────────────────────────────
export async function loginWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

// ─── Logout ──────────────────────────────────────────────────────────────────
export async function logoutUser(): Promise<void> {
  await signOut(auth);
}

// ─── Password Reset ──────────────────────────────────────────────────────────
export async function resetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

// ─── Auth State Listener ─────────────────────────────────────────────────────
export function onAuthChange(callback: (user: User | null) => void) {
  return onAuthStateChanged(auth, callback);
}

// ─── Error Message Helper ────────────────────────────────────────────────────
export function getAuthErrorMessage(code: string): string {
  switch (code) {
    case "auth/email-already-in-use":
      return "EMAIL ALREADY REGISTERED";
    case "auth/invalid-email":
      return "INVALID EMAIL FORMAT";
    case "auth/operation-not-allowed":
      return "OPERATION NOT ALLOWED";
    case "auth/weak-password":
      return "PASSWORD TOO WEAK";
    case "auth/user-disabled":
      return "ACCOUNT DISABLED";
    case "auth/user-not-found":
      return "NO ACCOUNT FOUND";
    case "auth/wrong-password":
      return "INCORRECT PASSWORD";
    case "auth/invalid-credential":
      return "INVALID CREDENTIALS";
    case "auth/too-many-requests":
      return "TOO MANY ATTEMPTS. TRY LATER";
    case "auth/network-request-failed":
      return "NETWORK ERROR. CHECK CONNECTION";
    case "auth/popup-closed-by-user":
      return "SIGN-IN CANCELLED";
    default:
      return "AUTHENTICATION FAILED";
  }
}
