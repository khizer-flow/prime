import { motion } from "motion/react";

const mono = "font-['Share_Tech_Mono']";

export function StatBar({ label, abbr, value, icon: Icon, color }: {
  label: string; abbr: string; value: number; icon: React.ElementType; color: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <Icon size={10} style={{ color }} />
          <span className={`${mono} text-[10px] tracking-widest`} style={{ color }}>{abbr}</span>
        </div>
        <span className={`${mono} text-[11px] font-bold text-white`}>{value}<span className="text-[#666] text-[9px]">/100</span></span>
      </div>
      <div className="h-[5px] w-full bg-[#1a1a1a] border border-[#333]">
        <motion.div
          className="h-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}
