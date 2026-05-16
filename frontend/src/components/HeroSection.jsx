import { Link } from "react-router-dom";
import { Download, UserPlus, ChevronDown } from "lucide-react";

const HERO_BG = "https://static.prod-images.emergentagent.com/jobs/8da81b08-1dd3-48dc-bcf3-36088d367032/images/ecb6b548eba9f88687b3c8db5ca2389175c9a1e3e89f6216d59fbe3c75030572.png";

export default function HeroSection() {
  return (
    <section
      className="relative min-h-[92vh] flex items-center overflow-hidden"
      data-testid="hero-section"
    >
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${HERO_BG})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/70 to-[#050508]" />
      <div className="absolute inset-0 scanlines opacity-40" />

      {/* Decorative bracket frame */}
      <div className="absolute top-24 left-4 sm:left-8 w-16 h-16 border-l-2 border-t-2 border-[#00D2FF]/40" />
      <div className="absolute top-24 right-4 sm:right-8 w-16 h-16 border-r-2 border-t-2 border-[#00D2FF]/40" />
      <div className="absolute bottom-32 left-4 sm:left-8 w-16 h-16 border-l-2 border-b-2 border-[#00D2FF]/40" />
      <div className="absolute bottom-32 right-4 sm:right-8 w-16 h-16 border-r-2 border-b-2 border-[#00D2FF]/40" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 w-full">
        <div className="max-w-3xl animate-fadeUp">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-px bg-[#00D2FF]" />
            <span className="font-mono text-xs uppercase tracking-[0.4em] text-[#00D2FF]">
              Season 05 · Patch 05.08
            </span>
          </div>

          <h1
            className="font-display text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-black text-white leading-[0.95] mb-6"
            data-testid="hero-title"
          >
            ARKAN<span className="text-[#00D2FF] neon-text">2</span>
            <br />
            <span className="text-2xl sm:text-3xl lg:text-4xl tracking-[0.3em] text-slate-300 font-normal">
              PVP·LEGENDS·AWAIT
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mb-10" data-testid="hero-subtitle">
            Lépj be Arkan2 világába — a magyar Metin2 közösség legintenzívebb PvP szerverére.
            Egyedi kosztümök, 100% PvP fókusz, aktív rendezvények és valódi kihívás vár rád. A sárkány felébredt — készen állsz?
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              to="/letoltes"
              data-testid="hero-download-btn"
              className="group inline-flex items-center justify-center gap-3 px-8 py-4 bg-[#00D2FF] text-[#050508] font-bold uppercase tracking-[0.2em] text-sm hover:bg-[#33DBFF] transition-all shadow-[0_0_30px_rgba(0,210,255,0.5)] hover:shadow-[0_0_50px_rgba(0,210,255,0.8)] clip-angular-sm"
            >
              <Download className="w-4 h-4" />
              Letöltés
              <span className="font-mono text-xs opacity-60 group-hover:opacity-100 transition-opacity">2.65GB</span>
            </Link>
            <Link
              to="/regisztracio"
              data-testid="hero-register-btn"
              className="group inline-flex items-center justify-center gap-3 px-8 py-4 bg-transparent border border-[#00D2FF]/60 text-white font-bold uppercase tracking-[0.2em] text-sm hover:bg-[#00D2FF]/10 hover:border-[#00D2FF] transition-all clip-angular-sm"
            >
              <UserPlus className="w-4 h-4" />
              Regisztráció
            </Link>
          </div>

          <div className="mt-16 flex items-center gap-4 text-slate-500">
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            <span className="text-xs uppercase tracking-[0.3em] font-mono">Szerver Online · Ping 23ms</span>
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-slate-500 animate-float" data-testid="scroll-indicator">
        <ChevronDown className="w-6 h-6" />
      </div>
    </section>
  );
}
