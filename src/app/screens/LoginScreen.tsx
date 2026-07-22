import { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  ChevronRight, Eye, EyeOff, AtSign, Key,
  Fingerprint,
} from "lucide-react";
import { toast } from "sonner";
import { BrutalInput } from "../components/shared/BrutalInput";
import { loginUser, loginWithGoogle, resetPassword, getAuthErrorMessage } from "../../lib/authService";

const mono = "font-['Share_Tech_Mono']";
const condensed = "font-['Barlow_Condensed']";
const rajdhani = "font-['Rajdhani']";

export function LoginScreen({ onLogin, onRegister }: { onLogin: () => void; onRegister: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [loading, setLoading] = useState(false);
  const [biometric, setBiometric] = useState(false);
  const [glitch, setGlitch] = useState(false);

  useEffect(() => {
    const iv = setInterval(() => {
      setGlitch(true);
      setTimeout(() => setGlitch(false), 100);
    }, 4000);
    return () => clearInterval(iv);
  }, []);

  const validate = () => {
    const e: typeof errors = {};
    if (!email.includes("@")) e.email = "INVALID EMAIL FORMAT";
    if (password.length < 6) e.password = "MIN 6 CHARACTERS REQUIRED";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await loginUser(email, password);
      toast.success("AUTHENTICATION SUCCESSFUL", {
        description: "Welcome back, athlete.",
        style: { background: "#0a0a0a", border: "1px solid #00FF66", color: "#00FF66" },
      });
      onLogin();
    } catch (err: any) {
      const message = getAuthErrorMessage(err.code);
      setErrors({ password: message });
      toast.error("ACCESS DENIED", {
        description: message,
        style: { background: "#0a0a0a", border: "1px solid #ff3333", color: "#ff3333" },
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle();
      toast.success("GOOGLE AUTH SUCCESSFUL", {
        style: { background: "#0a0a0a", border: "1px solid #00FF66", color: "#00FF66" },
      });
      onLogin();
    } catch (err: any) {
      const message = getAuthErrorMessage(err.code);
      toast.error("GOOGLE AUTH FAILED", {
        description: message,
        style: { background: "#0a0a0a", border: "1px solid #ff3333", color: "#ff3333" },
      });
    }
  };

  const handleForgotPassword = async () => {
    if (!email || !email.includes("@")) {
      setErrors({ email: "ENTER EMAIL FIRST" });
      return;
    }
    try {
      await resetPassword(email);
      toast.success("RESET CODE SENT", {
        description: `Check ${email} for reset instructions.`,
        style: { background: "#0a0a0a", border: "1px solid #00FF66", color: "#00FF66" },
      });
    } catch (err: any) {
      toast.error("RESET FAILED", {
        description: getAuthErrorMessage(err.code),
        style: { background: "#0a0a0a", border: "1px solid #ff3333", color: "#ff3333" },
      });
    }
  };

  return (
    <div className="relative flex flex-col h-full bg-black overflow-y-auto overflow-x-hidden">
      {/* Scanlines */}
      <div className="pointer-events-none fixed inset-0 z-0"
        style={{ background: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,255,102,0.01) 3px, rgba(0,255,102,0.01) 4px)" }} />

      {/* Top neon bar */}
      <div className="h-[3px] w-full flex-shrink-0 bg-[#00FF66]"
        style={{ boxShadow: "0 0 18px rgba(0,255,102,0.7)" }} />

      {/* Corner brackets */}
      <div className="absolute top-4 left-4 w-5 h-5 border-t-2 border-l-2 border-[#00FF66] z-10" />
      <div className="absolute top-4 right-4 w-5 h-5 border-t-2 border-r-2 border-[#00FF66] z-10" />

      {/* Logo */}
      <div className="flex flex-col items-center pt-10 pb-6 relative z-10 flex-shrink-0">
        <motion.h1
          animate={glitch ? { x: [0, -3, 3, 0], skewX: [0, -1, 1, 0] } : {}}
          transition={{ duration: 0.1 }}
          className={`${condensed} text-[64px] font-black tracking-[-2px] leading-none text-white`}
          style={{ textShadow: glitch ? "3px 0 #00FF66, -3px 0 #FFD700" : "2px 2px 0 #00FF66" }}
        >
          PRIME
        </motion.h1>
        <div className="h-[2px] w-24 bg-[#00FF66] mt-1 mb-3" />
        <span className={`${mono} text-[9px] text-[#e0e0e0] tracking-[0.4em]`}>ATHLETE AUTHENTICATION</span>
      </div>

      {/* Mode badge */}
      <div className="mx-6 mb-5 border border-[#00FF66] bg-[#001a0a] px-4 py-2 flex items-center justify-between flex-shrink-0 relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-[#00FF66] animate-pulse" />
          <span className={`${mono} text-[#00FF66] text-[10px] tracking-widest`}>// MODE: LOGIN</span>
        </div>
        <span className={`${mono} text-[9px] text-[#00FF66] opacity-80`}>v2.4.1</span>
      </div>

      {/* Form */}
      <div className="flex flex-col gap-4 px-6 relative z-10 flex-shrink-0">
        <BrutalInput
          icon={AtSign}
          label="// EMAIL_ADDRESS"
          type="email"
          placeholder="athlete@prime.io"
          value={email}
          onChange={v => { setEmail(v); setErrors(p => ({ ...p, email: undefined })); }}
          error={errors.email}
        />
        <BrutalInput
          icon={Key}
          label="// ACCESS_CODE"
          type={showPass ? "text" : "password"}
          placeholder="••••••••••••"
          value={password}
          onChange={v => { setPassword(v); setErrors(p => ({ ...p, password: undefined })); }}
          error={errors.password}
          suffix={
            <button onClick={() => setShowPass(p => !p)} className="flex-shrink-0 p-1">
              {showPass ? <EyeOff size={14} className="text-[#fff]" /> : <Eye size={14} className="text-[#fff]" />}
            </button>
          }
        />

        <div className="flex justify-between items-center">
          <span className={`${mono} text-[9px] text-[#ccc] tracking-widest`}>SECURE 256-BIT ENCRYPTION</span>
          <button
            onClick={handleForgotPassword}
            className={`${mono} text-[9px] text-[#fff] tracking-widest hover:text-[#00FF66] transition-colors`}
          >
            FORGOT CODE? →
          </button>
        </div>

        {/* Primary CTA */}
        <motion.button
          onClick={handleLogin}
          whileTap={{ scale: 0.97 }}
          disabled={loading}
          className="w-full h-16 bg-[#00FF66] border-2 border-[#00FF66] flex items-center justify-between px-5 relative overflow-hidden"
          style={{ boxShadow: loading ? "none" : "0 0 36px rgba(0,255,102,0.45)" }}
        >
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: "repeating-linear-gradient(45deg,#000 0,#000 1px,transparent 0,transparent 50%)", backgroundSize: "8px 8px" }} />
          <div className="flex flex-col items-start relative z-10">
            <span className={`${mono} text-black text-[9px] tracking-widest`}>// AUTHENTICATE</span>
            <span className={`${condensed} text-black text-2xl font-black tracking-wider leading-tight`}>
              {loading ? "VERIFYING..." : "LOGIN"}
            </span>
          </div>
          <div className="relative z-10">
            {loading
              ? <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin" />
              : <ChevronRight size={28} className="text-black" strokeWidth={3} />}
          </div>
        </motion.button>

        {/* Divider */}
        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-[#1a1a1a]" />
          <span className={`${mono} text-[9px] text-[#ccc] tracking-widest`}>OR</span>
          <div className="h-px flex-1 bg-[#1a1a1a]" />
        </div>

        {/* Biometric */}
        <motion.button
          onClick={() => { setBiometric(true); setTimeout(() => { setBiometric(false); onLogin(); }, 1200); }}
          whileTap={{ scale: 0.97 }}
          className="w-full h-14 border-2 bg-[#0a0a0a] flex items-center justify-center gap-3 relative overflow-hidden transition-colors"
          style={{ borderColor: biometric ? "#00FF66" : "#2a2a2a", boxShadow: biometric ? "0 0 24px rgba(0,255,102,0.25)" : "none" }}
        >
          <Fingerprint size={20} style={{ color: biometric ? "#00FF66" : "#e0e0e0" }} />
          <div className="flex flex-col items-start">
            <span className={`${mono} text-[8px] tracking-widest`} style={{ color: biometric ? "#00FF66" : "#ccc" }}>
              {biometric ? "// SCANNING..." : "// BIOMETRIC_AUTH"}
            </span>
            <span className={`${rajdhani} text-sm font-semibold`} style={{ color: biometric ? "#00FF66" : "#fff" }}>
              {biometric ? "HOLD STILL" : "Fingerprint / Face ID"}
            </span>
          </div>
          {biometric && <div className="absolute inset-0 border-2 border-[#00FF66] animate-ping opacity-20" />}
        </motion.button>

        {/* Social row */}
        <div className="grid grid-cols-3 gap-2">
          {[{ label: "GOOGLE", color: "#ea4335", action: handleGoogleLogin }, { label: "APPLE", color: "#f0f0f0", action: () => toast.info("APPLE SIGN-IN COMING SOON", { style: { background: "#0a0a0a", border: "1px solid #555", color: "#f0f0f0" }}) }, { label: "STRAVA", color: "#fc4c02", action: () => toast.info("STRAVA SYNC COMING SOON", { style: { background: "#0a0a0a", border: "1px solid #555", color: "#f0f0f0" }}) }].map(({ label, color, action }) => (
            <button key={label} onClick={action} className="h-10 border border-[#1a1a1a] bg-[#080808] flex items-center justify-center hover:border-[#2a2a2a] transition-colors">
              <span className={`${mono} text-[8px] tracking-widest`} style={{ color }}>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Register CTA */}
      <div className="px-6 pt-6 pb-8 flex flex-col gap-3 relative z-10 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="h-px flex-1 bg-[#1a1a1a]" />
          <span className={`${mono} text-[9px] text-[#777] tracking-widest`}>NEW RECRUIT?</span>
          <div className="h-px flex-1 bg-[#1a1a1a]" />
        </div>
        <motion.button
          onClick={onRegister}
          whileTap={{ scale: 0.97 }}
          className="w-full h-14 border-2 border-[#2a2a2a] bg-transparent flex items-center justify-between px-5 group hover:border-[#FFD700] transition-colors"
        >
          <div className="flex flex-col items-start">
            <span className={`${mono} text-[9px] tracking-widest text-[#ccc] group-hover:text-[#FFD700] transition-colors`}>// CREATE_ACCOUNT</span>
            <span className={`${condensed} text-xl font-black text-[#fff] group-hover:text-[#FFD700] tracking-wider transition-colors`}>REGISTER NOW</span>
          </div>
          <ChevronRight size={20} className="text-[#ccc] group-hover:text-[#FFD700] transition-colors" strokeWidth={2.5} />
        </motion.button>
      </div>

      {/* Bottom neon bar */}
      <div className="h-[3px] w-full flex-shrink-0 bg-[#FFD700]"
        style={{ boxShadow: "0 0 18px rgba(255,215,0,0.5)" }} />
    </div>
  );
}
