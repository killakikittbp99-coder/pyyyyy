import { useEffect, useState } from "react";
import { Crown, Trophy } from "lucide-react";
import api from "../lib/api";

const classColors = {
  "Harcos": "text-red-400",
  "Nindzsa": "text-purple-400",
  "Sura": "text-orange-400",
  "Sámán": "text-emerald-400",
};

export default function RankingPage() {
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/rankings").then((res) => {
      setRankings(res.data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="min-h-screen pt-24 pb-32 px-4 sm:px-6 lg:px-8" data-testid="ranking-page">
      <div className="max-w-7xl mx-auto">
        <div className="mb-16 max-w-3xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-px bg-[#00D2FF]" />
            <span className="font-mono text-xs uppercase tracking-[0.4em] text-[#00D2FF]">
              Karakter Ranglista
            </span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight">
            A szerver <span className="text-[#00D2FF] neon-text">legjobbjai</span>
          </h1>
        </div>

        <div className="bg-[#0A0D14]/70 backdrop-blur-xl border border-[#1A2333] clip-angular overflow-hidden">
          <div className="grid grid-cols-12 gap-4 px-4 sm:px-8 py-4 text-[10px] sm:text-xs uppercase tracking-[0.2em] text-slate-500 border-b border-[#1A2333]">
            <div className="col-span-1">#</div>
            <div className="col-span-5 sm:col-span-4">Karakter</div>
            <div className="col-span-3 hidden sm:block">Klán</div>
            <div className="col-span-3 sm:col-span-2 text-center">Szint</div>
            <div className="col-span-3 sm:col-span-2 text-right">PK Pont</div>
          </div>

          {loading ? (
            <div className="px-8 py-16 text-center text-slate-500">Adatok betöltése...</div>
          ) : (
            rankings.map((player, idx) => (
              <div
                key={player.rank}
                data-testid={`rank-row-${player.rank}`}
                className="grid grid-cols-12 gap-4 items-center px-4 sm:px-8 py-5 border-b border-[#1A2333]/40 last:border-0 hover:bg-[#00D2FF]/[0.03] transition-colors group"
              >
                <div className="col-span-1 flex items-center">
                  {idx === 0 ? (
                    <Crown className="w-5 h-5 text-[#00D2FF] neon-text" />
                  ) : (
                    <span className="font-display text-xl font-black text-slate-600 group-hover:text-[#00D2FF] transition-colors">
                      0{player.rank}
                    </span>
                  )}
                </div>
                <div className="col-span-5 sm:col-span-4">
                  <div className="text-white font-semibold tracking-wide">{player.name}</div>
                  <div className={`text-xs ${classColors[player.char_class] || "text-slate-400"} mt-0.5`}>
                    {player.char_class}
                  </div>
                </div>
                <div className="col-span-3 hidden sm:block text-sm text-slate-400 font-mono">
                  {player.guild || "—"}
                </div>
                <div className="col-span-3 sm:col-span-2 text-center">
                  <span className="font-mono text-[#00D2FF] font-bold">{player.level}</span>
                </div>
                <div className="col-span-3 sm:col-span-2 text-right">
                  <span className="font-mono text-white font-bold">{player.pk_score.toLocaleString()}</span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="mt-6 flex items-center gap-2 text-xs text-slate-500 font-mono">
          <Trophy className="w-3.5 h-3.5 text-[#00D2FF]" />
          <span>Frissítve: {new Date().toLocaleDateString("hu-HU")}</span>
        </div>
      </div>
    </div>
  );
}
