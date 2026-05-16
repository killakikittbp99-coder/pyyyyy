import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Coins, MessageSquare, Star, Info, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import api from "../lib/api";
import { useAuth } from "../contexts/AuthContext";

export default function SmsPackagesPage() {
  const { user } = useAuth();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    api.get("/sms-packages").then((res) => {
      setPackages(res.data);
      setLoading(false);
    });
  }, []);

  const copySms = (pkg) => {
    const personalized = user
      ? `${pkg.sms_keyword} ${user.login}`
      : pkg.sms_keyword;
    navigator.clipboard.writeText(personalized);
    setCopiedId(pkg.id);
    toast.success("SMS szöveg vágólapra másolva");
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="min-h-screen pt-24 pb-32 px-4 sm:px-6 lg:px-8" data-testid="sms-page">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-px bg-[#00D2FF]" />
            <span className="font-mono text-xs uppercase tracking-[0.4em] text-[#00D2FF]">
              SMS Coin Feltöltés
            </span>
            <div className="w-12 h-px bg-[#00D2FF]" />
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight mb-6">
            Vásárolj <span className="text-[#00D2FF] neon-text">Dragon Coinokat</span>
          </h1>
          <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
            Küldj egy SMS-t az alábbi szöveggel és számra. A coinok pár percen belül automatikusan jóváírásra kerülnek a fiókodon.
          </p>
        </div>

        {!user && (
          <div className="max-w-2xl mx-auto mb-10 p-5 border border-[#00D2FF]/30 bg-[#00D2FF]/5 flex items-start gap-3" data-testid="login-notice">
            <Info className="w-5 h-5 text-[#00D2FF] shrink-0 mt-0.5" />
            <div className="text-sm text-slate-300">
              A személyes SMS szöveghez{" "}
              <Link to="/belepes" className="text-[#00D2FF] hover:underline">jelentkezz be</Link>
              . A feltöltés a bejelentkezett login névhez kapcsolódik.
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-center text-slate-500 py-16">Csomagok betöltése...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="packages-grid">
            {packages.map((pkg, i) => (
              <div
                key={pkg.id}
                data-testid={`sms-package-${pkg.id}`}
                className={`group relative bg-[#0A0D14] border ${pkg.popular ? "border-[#00D2FF]/50 shadow-[0_0_30px_rgba(0,210,255,0.15)]" : "border-[#1A2333]"} hover:border-[#00D2FF]/60 transition-all duration-500 p-8 clip-angular overflow-hidden`}
              >
                {pkg.popular && (
                  <div className="absolute top-4 right-4 px-3 py-1 bg-[#00D2FF] text-[#050508] text-[10px] uppercase tracking-[0.2em] font-bold flex items-center gap-1">
                    <Star className="w-3 h-3" /> Népszerű
                  </div>
                )}
                <div className="absolute -top-12 -right-12 w-40 h-40 bg-[#00D2FF]/5 rounded-full blur-3xl group-hover:bg-[#00D2FF]/15 transition-all duration-700" />

                <div className="relative flex flex-col">
                  <div className="flex items-center gap-2 mb-3">
                    <Coins className="w-5 h-5 text-[#00D2FF]" />
                    <span className="text-xs uppercase tracking-[0.3em] text-[#00D2FF] font-mono">Csomag {i + 1}</span>
                  </div>

                  <div className="font-display text-5xl font-black text-white mb-1 neon-text leading-none">
                    {pkg.coins.toLocaleString()}
                  </div>
                  <div className="text-sm text-slate-400 mb-6">Dragon Coin</div>

                  <div className="py-4 my-4 border-y border-[#1A2333]">
                    <div className="text-3xl font-display font-black text-white">{pkg.price_huf.toLocaleString()} Ft</div>
                    <div className="text-xs text-slate-500 font-mono uppercase tracking-widest mt-1">
                      {(pkg.price_huf / pkg.coins).toFixed(1)} Ft / coin
                    </div>
                  </div>

                  <div className="space-y-3 mt-2">
                    <div className="text-xs uppercase tracking-[0.2em] text-slate-500 font-mono">SMS szöveg</div>
                    <div className="flex items-center gap-2 p-3 bg-[#050508] border border-[#1A2333] font-mono text-sm text-[#00D2FF]">
                      <span className="flex-1 truncate">{pkg.sms_keyword}{user ? ` ${user.login}` : ""}</span>
                      <button
                        onClick={() => copySms(pkg)}
                        data-testid={`copy-sms-${pkg.id}`}
                        className="text-slate-500 hover:text-[#00D2FF] transition-colors"
                        aria-label="Másolás"
                      >
                        {copiedId === pkg.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                    <div className="text-xs uppercase tracking-[0.2em] text-slate-500 font-mono">Küld a számra</div>
                    <div className="p-3 bg-[#050508] border border-[#1A2333] font-mono text-base font-bold text-white tracking-widest">
                      {pkg.sms_number}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* How it works */}
        <div className="mt-20 max-w-4xl mx-auto">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white text-center mb-10">
            Hogyan <span className="text-[#00D2FF] neon-text">működik</span>?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { n: "01", t: "Válassz csomagot", d: "Nézd át a fenti csomagokat és válaszd ki neked megfelelőt." },
              { n: "02", t: "Küldj SMS-t", d: "Másold ki az SMS szöveget (login névvel együtt) és küldd el a megadott számra." },
              { n: "03", t: "Várd a coinokat", d: "1-5 percen belül a coinok automatikusan jóváírásra kerülnek a fiókodon." },
            ].map((s) => (
              <div key={s.n} className="p-6 border border-[#1A2333] clip-angular">
                <div className="font-display text-4xl font-black text-[#00D2FF] neon-text mb-3">{s.n}</div>
                <h3 className="text-white font-bold mb-2">{s.t}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
