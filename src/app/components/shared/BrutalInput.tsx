import { useState } from "react";
import { AlertCircle } from "lucide-react";

const mono = "font-['Share_Tech_Mono']";

export function BrutalInput({
  icon: Icon,
  label,
  type = "text",
  placeholder,
  value,
  onChange,
  error,
  suffix,
}: {
  icon: React.ElementType;
  label: string;
  type?: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  suffix?: React.ReactNode;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <div className="flex flex-col gap-1">
      <span className={`${mono} text-[9px] tracking-[0.3em] text-[#fff] uppercase`}>{label}</span>
      <div
        className="flex items-center border-2 bg-[#0a0a0a] h-14 px-3 gap-3 transition-colors"
        style={{ borderColor: error ? "#ff3333" : focused ? "#00FF66" : "#444" }}
      >
        <Icon size={16} style={{ color: error ? "#ff3333" : focused ? "#00FF66" : "#e0e0e0", flexShrink: 0 }} />
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={e => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={`${mono} flex-1 bg-transparent text-white text-sm tracking-wider outline-none placeholder-[#666] h-full`}
        />
        {suffix}
      </div>
      {error && (
        <div className="flex items-center gap-1 mt-0.5">
          <AlertCircle size={10} className="text-[#ff3333]" />
          <span className={`${mono} text-[9px] text-[#ff3333]`}>{error}</span>
        </div>
      )}
    </div>
  );
}
