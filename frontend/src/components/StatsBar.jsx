import { useEffect, useState } from "react";
import api from "../lib/api";

export default function StatsBar() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get("/server-stats").then((res) => setStats(res.data)).catch(() => {});
  }, []);

  const items = [
    { label: "Regisztrált fiók", value: stats?.registered_accounts ?? "—", suffix: "" },
    { label: "Karakter összesen", value: stats?.total_characters ?? "—", suffix: "" },
    { label: "Online most", value: stats?.online_now ?? "—", suffix: "" },
    { label: "24h aktív", value: stats?.last_24h ?? "—", suffix: "" },
  ];

  return (
    <section className="relative -mt-px border-y border-[#1A2333] bg-[#0A0D14]/60 backdrop-blur-md" data-testid="stats-bar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-[#1A2333]">
          {items.map((it, i) => (
            <div key={it.label} className="py-6 px-4 sm:px-8 text-center md:text-left" data-testid={`stat-${i}`}>
              <div className="font-display text-2xl sm:text-3xl font-black text-white neon-text">
                {typeof it.value === "number" ? it.value.toLocaleString() : it.value}
              </div>
              <div className="text-[10px] sm:text-xs uppercase tracking-[0.2em] text-slate-500 mt-1 font-mono">
                {it.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
