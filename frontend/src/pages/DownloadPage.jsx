import { useEffect, useState } from "react";
import { Download, ExternalLink, FileBox, HardDrive, Wrench } from "lucide-react";
import api from "../lib/api";

const providerIcons = {
  Mega: HardDrive,
  "Google Drive": FileBox,
};

export default function DownloadPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/downloads").then((res) => {
      setItems(res.data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="min-h-screen pt-16 pb-32 px-4 sm:px-6 lg:px-8" data-testid="download-page">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16 pt-16">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="w-12 h-px bg-[#00D2FF]" />
            <span className="font-mono text-xs uppercase tracking-[0.4em] text-[#00D2FF]">
              Letöltés · v05.08
            </span>
            <div className="w-12 h-px bg-[#00D2FF]" />
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight mb-6">
            Töltsd le a <span className="text-[#00D2FF] neon-text">kliensed</span>
          </h1>
          <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
            Válassz egy letöltési forrást az alábbiak közül. A patcher folyamatosan naprakészen tartja a játékod.
          </p>
        </div>

        {loading ? (
          <div className="text-center text-slate-500 py-16" data-testid="downloads-loading">Betöltés...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6" data-testid="downloads-grid">
            {items.map((item, i) => {
              const isPatcher = item.id === "patcher";
              const Icon = isPatcher ? Wrench : (providerIcons[item.provider] || HardDrive);
              return (
                <div
                  key={item.id}
                  data-testid={`download-card-${item.id}`}
                  className="group relative bg-[#0A0D14] border border-[#1A2333] hover:border-[#00D2FF]/50 transition-all duration-500 p-8 clip-angular overflow-hidden flex flex-col"
                >
                  <div className="absolute top-0 left-0 w-1 h-0 bg-[#00D2FF] group-hover:h-full transition-all duration-500" />
                  <div className="absolute -top-12 -right-12 w-40 h-40 bg-[#00D2FF]/5 rounded-full blur-3xl group-hover:bg-[#00D2FF]/15 transition-all duration-700" />

                  <div className="relative flex-1 flex flex-col">
                    <div className="flex items-center justify-between mb-6">
                      <div className="w-14 h-14 border border-[#00D2FF]/30 group-hover:border-[#00D2FF]/70 flex items-center justify-center clip-angular-sm transition-colors">
                        <Icon className="w-6 h-6 text-[#00D2FF]" />
                      </div>
                      <div className="text-right">
                        <div className="font-mono text-xs text-slate-500 uppercase tracking-widest">Verzió</div>
                        <div className="font-mono text-sm text-[#00D2FF]">{item.version}</div>
                      </div>
                    </div>

                    <h3 className="font-display text-2xl font-bold text-white mb-2">{item.title}</h3>
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-xs uppercase tracking-widest text-[#00D2FF] font-mono">{item.provider}</span>
                      <span className="text-slate-600">·</span>
                      <span className="text-xs uppercase tracking-widest text-slate-500 font-mono">{item.size}</span>
                    </div>
                    <p className="text-sm text-slate-400 leading-relaxed mb-8 flex-1">
                      {item.description}
                    </p>

                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid={`download-btn-${item.id}`}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#00D2FF]/10 border border-[#00D2FF]/50 text-[#00D2FF] hover:bg-[#00D2FF] hover:text-[#050508] transition-all uppercase tracking-widest text-xs font-bold clip-angular-sm"
                    >
                      <Download className="w-4 h-4" /> Letöltés <ExternalLink className="w-3 h-3 opacity-60" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-16 max-w-2xl mx-auto text-center" data-testid="install-help">
          <div className="text-xs uppercase tracking-[0.3em] text-[#00D2FF] mb-3 font-mono">Telepítés</div>
          <p className="text-sm text-slate-400 leading-relaxed">
            Töltsd le a klienst, csomagold ki egy mappába, majd futtasd a metin2client.exe fájlt.
            A Patcher segítségével mindig naprakész maradsz a friss tartalmakkal.
          </p>
        </div>
      </div>
    </div>
  );
}
