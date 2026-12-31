export default function ContinuityMeter({ score = 0, compact = false }) {
  const color = score >= 85 ? "var(--green)" : score >= 65 ? "var(--blue)" : score >= 40 ? "var(--amber)" : "var(--red)";
  return <div className={`continuity ${compact ? "compact" : ""}`}><div className="meter-track"><span style={{ width: `${score}%`, background: color }}/></div><b style={{ color }}>{score}%</b></div>;
}
