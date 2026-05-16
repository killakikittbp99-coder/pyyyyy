import { useEffect, useState } from "react";
import { Calendar } from "lucide-react";
import api from "../lib/api";

export default function NewsPage() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/news").then((res) => {
      setNews(res.data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="min-h-screen pt-24 pb-32 px-4 sm:px-6 lg:px-8" data-testid="news-page">
      <div className="max-w-7xl mx-auto">
        <div className="mb-16 max-w-3xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-px bg-[#00D2FF]" />
            <span className="font-mono text-xs uppercase tracking-[0.4em] text-[#00D2FF]">
              Hírközpont
            </span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight">
            Minden, ami a <span className="text-[#00D2FF] neon-text">szerveren</span> történik
          </h1>
        </div>

        {loading ? (
          <div className="text-center text-slate-500 py-16">Hírek betöltése...</div>
        ) : (
          <div className="space-y-8" data-testid="news-list">
            {news.map((item, i) => (
              <article
                key={item.id}
                data-testid={`news-item-${i}`}
                className="group grid grid-cols-1 md:grid-cols-12 gap-6 bg-[#0A0D14] border border-[#1A2333] hover:border-[#00D2FF]/40 transition-all duration-500 p-6 clip-angular"
              >
                <div className="md:col-span-4 relative aspect-[16/10] overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute top-3 left-3 px-3 py-1 bg-[#050508]/80 backdrop-blur-sm border border-[#00D2FF]/40 text-[10px] uppercase tracking-[0.2em] text-[#00D2FF] font-mono">
                    {item.category}
                  </div>
                </div>
                <div className="md:col-span-8 flex flex-col justify-center">
                  <div className="flex items-center gap-2 text-xs text-slate-500 font-mono mb-3">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(item.published_at).toLocaleDateString("hu-HU", {
                      year: "numeric", month: "long", day: "numeric",
                    })}
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-3 group-hover:text-[#00D2FF] transition-colors">
                    {item.title}
                  </h2>
                  <p className="text-slate-400 leading-relaxed">{item.body}</p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
