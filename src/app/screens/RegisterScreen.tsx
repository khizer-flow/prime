import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ChevronRight, Eye, EyeOff, User, Mail, AtSign, Key,
  Fingerprint, CheckCircle, ArrowLeft, AlertCircle, ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { BrutalInput } from "../components/shared/BrutalInput";
import { PasswordStrength } from "../components/shared/PasswordStrength";
import { registerUser, getAuthErrorMessage } from "../../lib/authService";
import { createUserProfile } from "../../lib/userService";
import { updateLeaderboardEntry } from "../../lib/leaderboardService";

const mono = "font-['Share_Tech_Mono']";
const condensed = "font-['Barlow_Condensed']";
const rajdhani = "font-['Rajdhani']";

export function RegisterScreen({ onRegister, onLogin }: { onRegister: () => void; onLogin: () => void }) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", username: "",
    password: "", confirmPassword: "", dob: "",
  });
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [selectedSports, setSelectedSports] = useState<string[]>([]);

  const sports = ["CYCLING", "RUNNING", "STRENGTH", "SWIMMING", "TRIATHLON", "FOOTBALL", "BASKETBALL", "ROWING"];

  const setField = (k: keyof typeof form) => (v: string) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => { const n = { ...e }; delete n[k]; return n; });
  };

  const validate1 = () => {
    const e: Record<string, string> = {};
    if (!form.firstName.trim()) e.firstName = "FIRST NAME REQUIRED";
    if (!form.lastName.trim()) e.lastName = "LAST NAME REQUIRED";
    if (!form.email.includes("@")) e.email = "INVALID EMAIL FORMAT";
    if (form.username.length < 3) e.username = "MIN 3 CHARACTERS";
    setErrors(e); return !Object.keys(e).length;
  };
  const validate2 = () => {
    const e: Record<string, string> = {};
    if (form.password.length < 8) e.password = "MIN 8 CHARACTERS";
    if (form.password !== form.confirmPassword) e.confirmPassword = "PASSWORDS DO NOT MATCH";
    setErrors(e); return !Object.keys(e).length;
  };
  const validate3 = () => {
    const e: Record<string, string> = {};
    if (!selectedSports.length) e.sport = "SELECT AT LEAST ONE SPORT";
    setErrors(e); return !Object.keys(e).length;
  };

  const handleNext = async () => {
    if (step === 1 && validate1()) setStep(2);
    else if (step === 2 && validate2()) setStep(3);
    else if (step === 3 && validate3()) {
      setLoading(true);
      try {
        // 1. Create Firebase Auth user
        const user = await registerUser(form.email, form.password);

        // 2. Create Firestore profile
        await createUserProfile(user.uid, {
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          username: form.username,
          dob: form.dob,
          selectedSports,
        });

        // 3. Create leaderboard entry
        await updateLeaderboardEntry(user.uid, {
          name: `${form.lastName.toUpperCase()}, ${form.firstName.charAt(0).toUpperCase()}.`,
          username: form.username,
          xp: 0,
        });

        toast.success("ENROLLMENT COMPLETE", {
          description: `Welcome, ${form.firstName}. Your journey begins now.`,
          style: { background: "#0a0a0a", border: "1px solid #00FF66", color: "#00FF66" },
        });
        onRegister();
      } catch (err: any) {
        const message = getAuthErrorMessage(err.code);
        toast.error("ENROLLMENT FAILED", {
          description: message,
          style: { background: "#0a0a0a", border: "1px solid #ff3333", color: "#ff3333" },
        });
        // If email already in use, go back to step 1
        if (err.code === "auth/email-already-in-use") {
          setStep(1);
          setErrors({ email: message });
        }
      } finally {
        setLoading(false);
      }
    }
  };

  const stepLabels = ["IDENTITY", "SECURITY", "PROFILE"];

  return (
    <div className="relative flex flex-col h-full bg-black overflow-hidden">
      {/* Scanlines */}
      <div className="pointer-events-none absolute inset-0 z-0"
        style={{ background: "repeating-linear-gradient(0deg,transparent,transparent 3px,rgba(0,255,102,0.01) 3px,rgba(0,255,102,0.01) 4px)" }} />

      {/* Top bar */}
      <div className="h-[3px] w-full flex-shrink-0 bg-[#FFD700]"
        style={{ boxShadow: "0 0 18px rgba(255,215,0,0.6)" }} />

      {/* Fixed header */}
      <div className="px-6 pt-6 pb-0 flex-shrink-0 relative z-10">
        {/* Nav row */}
        <div className="flex items-center justify-between mb-5">
          <button onClick={onLogin} className="flex items-center gap-2 group">
            <ArrowLeft size={14} className="text-[#444] group-hover:text-[#00FF66] transition-colors" />
            <span className={`${mono} text-[9px] text-[#444] group-hover:text-[#00FF66] tracking-widest transition-colors`}>
              BACK_TO_LOGIN
            </span>
          </button>
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 bg-[#FFD700]" />
            <span className={`${mono} text-[9px] text-[#FFD700] tracking-widest`}>NEW_RECRUIT</span>
          </div>
        </div>

        {/* Title */}
        <div className="mb-5">
          <span className={`${mono} text-[9px] text-[#444] tracking-[0.4em]`}>// ENLIST NOW</span>
          <h2 className={`${condensed} text-5xl font-black text-white leading-none mt-1`}
            style={{ textShadow: "2px 2px 0 #FFD700" }}>
            CREATE<br />ACCOUNT
          </h2>
        </div>

        {/* Step tracker */}
        <div className="flex items-center mb-2">
          {stepLabels.map((label, i) => {
            const n = (i + 1) as 1 | 2 | 3;
            const done = n < step;
            const active = n === step;
            return (
              <div key={label} className="flex items-center flex-1">
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <div className="w-6 h-6 border-2 flex items-center justify-center"
                    style={{
                      borderColor: done ? "#00FF66" : active ? "#FFD700" : "#2a2a2a",
                      backgroundColor: done ? "#00FF66" : active ? "rgba(255,215,0,0.08)" : "transparent",
                    }}>
                    {done
                      ? <CheckCircle size={11} className="text-black" />
                      : <span className={`${mono} text-[9px] font-bold`} style={{ color: active ? "#FFD700" : "#333" }}>{n}</span>}
                  </div>
                  <span className={`${mono} text-[8px] tracking-widest`}
                    style={{ color: done ? "#00FF66" : active ? "#FFD700" : "#333" }}>
                    {label}
                  </span>
                </div>
                {i < 2 && (
                  <div className="h-px flex-1 mx-2"
                    style={{ backgroundColor: done ? "#00FF66" : "#1a1a1a" }} />
                )}
              </div>
            );
          })}
        </div>

        {/* Progress bar */}
        <div className="h-[2px] bg-[#1a1a1a] w-full mb-5">
          <motion.div className="h-full bg-[#FFD700]"
            animate={{ width: `${(step / 3) * 100}%` }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            style={{ boxShadow: "0 0 8px rgba(255,215,0,0.5)" }} />
        </div>
      </div>

      {/* Scrollable form body */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden px-6 pb-4 relative z-10">
        <AnimatePresence mode="wait">

          {/* ── Step 1: Identity ── */}
          {step === 1 && (
            <motion.div key="s1" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.18 }} className="flex flex-col gap-4">
              <div className="border-l-2 border-[#FFD700] pl-3">
                <p className={`${mono} text-[10px] text-[#FFD700] tracking-widest`}>01 — IDENTITY</p>
                <p className={`${rajdhani} text-sm text-[#444] font-semibold`}>Who are you, athlete?</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <BrutalInput icon={User} label="// FIRST_NAME" placeholder="Marcus"
                  value={form.firstName} onChange={setField("firstName")} error={errors.firstName} />
                <BrutalInput icon={User} label="// LAST_NAME" placeholder="Hayes"
                  value={form.lastName} onChange={setField("lastName")} error={errors.lastName} />
              </div>

              <BrutalInput icon={AtSign} label="// CALLSIGN" placeholder="apex_runner_42"
                value={form.username} onChange={setField("username")} error={errors.username} />

              <BrutalInput icon={Mail} label="// EMAIL_ADDRESS" type="email" placeholder="athlete@prime.io"
                value={form.email} onChange={setField("email")} error={errors.email} />

              <div className="flex flex-col gap-1">
                <span className={`${mono} text-[9px] tracking-[0.3em] text-[#555] uppercase`}>// DATE_OF_BIRTH</span>
                <div className="flex items-center border-2 border-[#2a2a2a] bg-[#0a0a0a] h-14 px-3 gap-3">
                  <ChevronDown size={15} className="text-[#444] flex-shrink-0" />
                  <input type="date" value={form.dob} onChange={e => setField("dob")(e.target.value)}
                    className={`${mono} flex-1 bg-transparent text-white text-sm tracking-wider outline-none h-full`}
                    style={{ colorScheme: "dark" }} />
                </div>
              </div>
            </motion.div>
          )}

          {/* ── Step 2: Security ── */}
          {step === 2 && (
            <motion.div key="s2" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.18 }} className="flex flex-col gap-4">
              <div className="border-l-2 border-[#FFD700] pl-3">
                <p className={`${mono} text-[10px] text-[#FFD700] tracking-widest`}>02 — SECURITY</p>
                <p className={`${rajdhani} text-sm text-[#444] font-semibold`}>Lock down your account.</p>
              </div>

              <BrutalInput icon={Key} label="// SET_ACCESS_CODE"
                type={showPass ? "text" : "password"} placeholder="Min 8 characters"
                value={form.password} onChange={setField("password")} error={errors.password}
                suffix={
                  <button onClick={() => setShowPass(p => !p)} className="flex-shrink-0 p-1">
                    {showPass ? <EyeOff size={13} className="text-[#555]" /> : <Eye size={13} className="text-[#555]" />}
                  </button>
                }
              />
              <PasswordStrength password={form.password} />

              <BrutalInput icon={Key} label="// CONFIRM_ACCESS_CODE"
                type={showPass ? "text" : "password"} placeholder="Repeat password"
                value={form.confirmPassword} onChange={setField("confirmPassword")} error={errors.confirmPassword} />

              <div className="border border-[#1a1a1a] bg-[#050505] p-3">
                <p className={`${mono} text-[9px] text-[#333] tracking-wider leading-[1.8]`}>
                  &gt; USE UPPERCASE + NUMBERS + SYMBOLS<br />
                  &gt; MIN 8 CHARACTERS FOR ELITE RATING<br />
                  &gt; DO NOT REUSE PREVIOUS CODES
                </p>
              </div>

              <div className="border border-[#2a2a2a] bg-[#0a0a0a] px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Fingerprint size={17} className="text-[#00FF66]" />
                  <div>
                    <p className={`${rajdhani} text-sm font-bold text-white`}>Enable 2FA</p>
                    <p className={`${mono} text-[8px] text-[#444]`}>BIOMETRIC + PIN VERIFICATION</p>
                  </div>
                </div>
                <div className="w-10 h-5 border-2 border-[#00FF66] bg-[#001a0a] flex items-center px-0.5">
                  <div className="w-3.5 h-3.5 bg-[#00FF66] ml-auto" />
                </div>
              </div>
            </motion.div>
          )}

          {/* ── Step 3: Profile ── */}
          {step === 3 && (
            <motion.div key="s3" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.18 }} className="flex flex-col gap-4">
              <div className="border-l-2 border-[#FFD700] pl-3">
                <p className={`${mono} text-[10px] text-[#FFD700] tracking-widest`}>03 — PROFILE</p>
                <p className={`${rajdhani} text-sm text-[#444] font-semibold`}>Choose your disciplines.</p>
              </div>

              <div className="flex items-center justify-between">
                <span className={`${mono} text-[9px] text-[#555] tracking-widest`}>// SELECT_SPORTS</span>
                {errors.sport && (
                  <div className="flex items-center gap-1">
                    <AlertCircle size={9} className="text-[#ff3333]" />
                    <span className={`${mono} text-[8px] text-[#ff3333]`}>{errors.sport}</span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                {sports.map(sport => {
                  const on = selectedSports.includes(sport);
                  return (
                    <motion.button key={sport} whileTap={{ scale: 0.96 }}
                      onClick={() => setSelectedSports(p => on ? p.filter(s => s !== sport) : [...p, sport])}
                      className="h-12 border-2 flex items-center justify-between px-3 transition-colors"
                      style={{
                        borderColor: on ? "#00FF66" : "#2a2a2a",
                        backgroundColor: on ? "rgba(0,255,102,0.07)" : "#0a0a0a",
                        boxShadow: on ? "0 0 10px rgba(0,255,102,0.15)" : "none",
                      }}>
                      <span className={`${mono} text-[10px] tracking-widest`}
                        style={{ color: on ? "#00FF66" : "#444" }}>{sport}</span>
                      {on && <CheckCircle size={11} className="text-[#00FF66]" />}
                    </motion.button>
                  );
                })}
              </div>

              {selectedSports.length > 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  className="border border-[#00FF66] bg-[#001a0a] px-3 py-2">
                  <p className={`${mono} text-[9px] text-[#00FF66] tracking-widest leading-relaxed`}>
                    {selectedSports.length} SPORT{selectedSports.length > 1 ? "S" : ""} SELECTED<br />
                    <span className="text-[#00FF66] opacity-60">{selectedSports.join(" // ")}</span>
                  </p>
                </motion.div>
              )}

              {/* Card preview */}
              <div className="border border-[#1a1a1a] bg-[#0a0a0a] p-4 flex items-center gap-4">
                <div className="relative w-14 h-14 border-2 border-[#2a2a2a] flex-shrink-0 flex items-center justify-center bg-[#111]">
                  <User size={20} className="text-[#333]" />
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-[#FFD700] flex items-center justify-center">
                    <span className="text-black text-[8px] font-black leading-none">1</span>
                  </div>
                </div>
                <div>
                  <p className={`${condensed} text-lg font-black text-white tracking-wide leading-tight`}>
                    {form.firstName || "ATHLETE"} {form.lastName}
                  </p>
                  <p className={`${mono} text-[9px] text-[#444]`}>@{form.username || "callsign"}</p>
                  <p className={`${mono} text-[9px] text-[#FFD700] mt-1`}>RECRUIT // LV.01 // OVR: 60</p>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* Fixed footer CTA */}
      <div className="px-6 pt-4 pb-5 flex-shrink-0 relative z-10 border-t border-[#111]">
        <motion.button onClick={handleNext} whileTap={{ scale: 0.97 }} disabled={loading}
          className="w-full h-16 border-2 border-[#FFD700] bg-[#FFD700] flex items-center justify-between px-5 relative overflow-hidden"
          style={{ boxShadow: loading ? "none" : "0 0 36px rgba(255,215,0,0.4)" }}>
          <div className="absolute inset-0 opacity-10"
            style={{ backgroundImage: "repeating-linear-gradient(45deg,#000 0,#000 1px,transparent 0,transparent 50%)", backgroundSize: "8px 8px" }} />
          <div className="flex flex-col items-start relative z-10">
            <span className={`${mono} text-black text-[9px] tracking-widest`}>
              {step < 3 ? `// STEP_${step}_OF_3` : "// FINALIZE_ENROLLMENT"}
            </span>
            <span className={`${condensed} text-black text-2xl font-black tracking-wider leading-tight`}>
              {loading ? "ENLISTING..." : step < 3 ? "NEXT" : "CREATE ACCOUNT"}
            </span>
          </div>
          <div className="relative z-10">
            {loading
              ? <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin" />
              : <ChevronRight size={26} className="text-black" strokeWidth={3} />}
          </div>
        </motion.button>
      </div>

      {/* Bottom neon bar */}
      <div className="h-[3px] w-full flex-shrink-0 bg-[#FFD700]"
        style={{ boxShadow: "0 0 18px rgba(255,215,0,0.5)" }} />
    </div>
  );
}
