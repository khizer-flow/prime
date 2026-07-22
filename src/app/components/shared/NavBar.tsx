import { Home, Activity, Trophy } from "lucide-react";

type Screen = "splash" | "login" | "register" | "home" | "workout-mode" | "tracking" | "rewards";

const mono = "font-['Share_Tech_Mono']";

export function NavBar({ screen, onNav }: { screen: Screen; onNav: (s: Screen) => void }) {
  const items = [
    { id: "home" as Screen, icon: Home, label: "HOME" },
    { id: "tracking" as Screen, icon: Activity, label: "TRACK" },
    { id: "rewards" as Screen, icon: Trophy, label: "REWARDS" },
  ];
  return (
    <div className="flex border-t-2 border-[#1a1a1a] bg-[#050505]">
      {items.map(({ id, icon: Icon, label }) => {
        const active = screen === id;
        return (
          <button key={id} onClick={() => onNav(id)} className="flex-1 flex flex-col items-center py-3 gap-1">
            <Icon size={18} style={{ color: active ? "#00FF66" : "#ccc" }} strokeWidth={active ? 2.5 : 1.5} />
            <span className={`${mono} text-[8px] tracking-widest`} style={{ color: active ? "#00FF66" : "#ccc" }}>{label}</span>
            {active && <div className="w-1 h-1 bg-[#00FF66]" />}
          </button>
        );
      })}
    </div>
  );
}
