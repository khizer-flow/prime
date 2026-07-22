import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { ChevronRight, CheckCircle } from "lucide-react";

const mono = "font-['Share_Tech_Mono']";
const condensed = "font-['Barlow_Condensed']";
const rajdhani = "font-['Rajdhani']";

export function SplashScreen({ onProceed }: { onProceed: () => void }) {
  const [agreed, setAgreed] = useState(false);
  const [glitch, setGlitch] = useState(false);

  useEffect(() => {
    const iv = setInterval(() => {
      setGlitch(true);
      setTimeout(() => setGlitch(false), 120);
    }, 3000);
    return () => clearInterval(iv);
  }, []);

  return (
    <div className="relative flex flex-col items-center justify-between min-h-full bg-black px-6 py-12 overflow-hidden">
      <div className="pointer-events-none absolute inset-0 z-10"
        style={{ background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,102,0.015) 2px, rgba(0,255,102,0.015) 4px)" }} />
      {[["top-4 left-4", "border-t-2 border-l-2"], ["top-4 right-4", "border-t-2 border-r-2"],
        ["bottom-4 left-4", "border-b-2 border-l-2"], ["bottom-4 right-4", "border-b-2 border-r-2"]].map(([pos, border], i) => (
        <div key={i} className={`absolute ${pos} w-6 h-6 border-[#00FF66] ${border}`} />
      ))}
      <div className="flex flex-col items-center gap-3 mt-8">
        <div className="flex items-center gap-2">
          <div className="w-2 h-8 bg-[#00FF66]" />
          <span className={`${mono} text-[10px] text-[#00FF66] tracking-[0.4em] uppercase`}>Multi-Sport Athletic OS</span>
          <div className="w-2 h-8 bg-[#00FF66]" />
        </div>
        <motion.div
          animate={glitch ? { x: [0, -4, 4, -2, 0], skewX: [0, -2, 2, 0] } : {}}
          transition={{ duration: 0.12 }}
          className="relative"
        >
          <h1
            className={`${condensed} text-[96px] font-black tracking-[-2px] leading-none text-white select-none`}
            style={{ textShadow: glitch ? "4px 0 #00FF66, -4px 0 #FFD700" : "3px 3px 0 #00FF66" }}
          >
            PRIME
          </h1>
          <div className="absolute -bottom-2 left-0 right-0 h-[3px] bg-[#00FF66]" />
        </motion.div>
        <p className={`${rajdhani} text-sm font-semibold text-[#ccc] tracking-widest uppercase mt-2`}>
          Dominate Every Discipline
        </p>
      </div>
      <div className="flex flex-col items-center gap-6">
        <div className="relative w-48 h-48 border-2 border-[#00FF66] flex items-center justify-center"
          style={{ boxShadow: "0 0 40px rgba(0,255,102,0.2), inset 0 0 40px rgba(0,255,102,0.05)" }}>
          <div className="absolute inset-2 border border-[#333]" />
          <div className="flex flex-col items-center gap-2">
            <div className="w-16 h-16 rounded-full bg-[#1a1a1a] border-2 border-[#333] flex items-center justify-center overflow-hidden">
              <img src="https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=80&h=80&fit=crop&auto=format"
                alt="Athlete" className="w-full h-full object-cover opacity-70" />
            </div>
            <span className={`${mono} text-[#00FF66] text-xs tracking-widest`}>// READY</span>
            <div className="flex gap-1">
              {[1,2,3,4,5].map(i => <div key={i} className="w-6 h-1 bg-[#00FF66]" />)}
            </div>
          </div>
          <div className="absolute top-0 left-0 w-3 h-3 bg-[#00FF66]" />
          <div className="absolute top-0 right-0 w-3 h-3 bg-[#00FF66]" />
          <div className="absolute bottom-0 left-0 w-3 h-3 bg-[#FFD700]" />
          <div className="absolute bottom-0 right-0 w-3 h-3 bg-[#FFD700]" />
        </div>
        <div className={`${mono} text-[10px] text-[#e0e0e0] tracking-widest text-center`}>
          BUILD v2.4.1 // ATHLETIC ENGINE 3.0<br />SYSTEMS NOMINAL // GPS ACTIVE
        </div>
      </div>
      <div className="w-full flex flex-col gap-4">
        <div className="border border-[#333] bg-[#0a0a0a] p-3">
          <p className={`${mono} text-[9px] text-[#fff] leading-relaxed`}>
            &gt; BY PROCEEDING YOU CONSENT TO BIOMETRIC DATA COLLECTION, LOCATION TRACKING,
            HEALTH METRICS ANALYSIS, AND PERFORMANCE BENCHMARKING. DATA STORED LOCALLY.
            NO THIRD-PARTY SHARING WITHOUT EXPLICIT CONSENT. VERSION 2.4.1 EULA APPLIES.
          </p>
        </div>
        <button onClick={() => setAgreed(!agreed)} className="flex items-center gap-3 w-full">
          <div className={`w-6 h-6 border-2 flex-shrink-0 flex items-center justify-center transition-colors ${agreed ? "border-[#00FF66] bg-[#00FF66]" : "border-[#555] bg-transparent"}`}>
            {agreed && <CheckCircle size={14} className="text-black" />}
          </div>
          <span className={`${mono} text-[11px] text-[#ccc] text-left`}>
            I HAVE READ AND AGREE TO THE TERMS AND CONDITIONS
          </span>
        </button>
        <motion.button
          onClick={() => agreed && onProceed()}
          whileTap={agreed ? { scale: 0.97 } : {}}
          className={`w-full h-16 border-2 flex items-center justify-between px-5 transition-all duration-200 ${agreed ? "bg-[#00FF66] border-[#00FF66] cursor-pointer" : "bg-transparent border-[#333] cursor-not-allowed"}`}
          style={agreed ? { boxShadow: "0 0 30px rgba(0,255,102,0.4)" } : {}}
        >
          <div className="flex flex-col items-start">
            <span className={`${mono} text-[9px] tracking-widest ${agreed ? "text-black" : "text-[#ccc]"}`}>// EXECUTE_COMMAND</span>
            <span className={`${condensed} text-xl font-black tracking-widest ${agreed ? "text-black" : "text-[#ccc]"}`}>I AGREE AND PROCEED</span>
          </div>
          <ChevronRight size={24} className={agreed ? "text-black" : "text-[#ccc]"} strokeWidth={3} />
        </motion.button>
      </div>
    </div>
  );
}
