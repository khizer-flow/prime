const mono = "font-['Share_Tech_Mono']";

export function PasswordStrength({ password }: { password: string }) {
  const score = password.length === 0 ? 0
    : password.length < 6 ? 1
    : password.length < 10 ? 2
    : /[A-Z]/.test(password) && /[0-9]/.test(password) && /[^a-zA-Z0-9]/.test(password) ? 4
    : 3;
  const labels = ["", "WEAK", "FAIR", "STRONG", "ELITE"];
  const colors = ["", "#ff3333", "#FFD700", "#00ccff", "#00FF66"];
  return password.length === 0 ? null : (
    <div className="flex flex-col gap-1">
      <div className="flex gap-1 h-[4px]">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="flex-1 transition-colors duration-300"
            style={{ backgroundColor: i <= score ? colors[score] : "#1a1a1a" }} />
        ))}
      </div>
      <span className={`${mono} text-[9px] tracking-widest`} style={{ color: colors[score] }}>
        PASSWORD STRENGTH: {labels[score]}
      </span>
    </div>
  );
}
