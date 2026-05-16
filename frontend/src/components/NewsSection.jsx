import { useEffect, useState } from "react";
import { ArrowRight, Calendar } from "lucide-react";
import api from "../lib/api";

export default function NewsSection() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/news").then((res) => {
      setNews(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  return (
    <section
      className="relative py-32 px-4 sm:px-6 lg:px-8"
      data-testid="news-section"
    >
      <div className="max-w-7xl mx-auto">
        <div className="mb-16 max-w-2xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-px bg-[#00D2FF]" />
            <span className="font-mono text-xs uppercase tracking-[0.4em] text-[#00D2FF]">
              Hírek · Események
            </span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight">
            Friss hírek a <span className="text-[#00D2FF] neon-text">frontról</span>
          </h2>
        </div>

        {loading ? (
          <div className="text-center text-slate-500 py-16" data-testid="news-loading">
            Hírek betöltése...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8" data-testid="news-grid">
            {news.slice(0, 3).map((item, i) => (
              <article
                key={item.id}
                data-testid={`news-card-${i}`}
                className="group relative bg-[#0A0D14] border border-[#1A2333] hover:border-[#00D2FF]/40 transition-all duration-500 overflow-hidden clip-angular flex flex-col"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0A0D14] via-[#0A0D14]/30 to-transparent" />
                  <div className="absolute top-4 left-4 px-3 py-1 bg-[#050508]/80 backdrop-blur-sm border border-[#00D2FF]/40 text-[10px] uppercase tracking-[0.2em] text-[#00D2FF] font-mono">
                    {item.category}
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex items-center gap-2 text-xs text-slate-500 font-mono mb-3">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(item.published_at).toLocaleDateString("hu-HU", {
                      year: "numeric", month: "short", day: "numeric",
                    })}
                  </div>
                  <h3 className="font-display text-xl font-bold text-white mb-3 leading-tight group-hover:text-[#00D2FF] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed mb-6 flex-1">
                    {item.excerpt}
                  </p>
                  <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#00D2FF] mt-auto">
                    Bővebben <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
