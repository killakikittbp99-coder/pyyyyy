import { Link } from "react-router-dom";
import { Coins, ShoppingCart, ShieldCheck, Info, ArrowRight, Sparkles } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export default function OrderPage() {
  const { user } = useAuth();

  const products = [
    {
      id: "md",
      title: "MD rendelés",
      column: "coins",
      colorLabel: "Dragon Coin",
      iframe: "/vps4you-md.html",
      description: "Az alábbi felületen tudsz MD-t rendelni PayPal segítségével.",
      status: "MD Duplázás Inaktív!",
      icon: Coins,
      accent: "#00D2FF",
    },
    {
      id: "jd",
      title: "JD rendelés",
      column: "jcoins",
      colorLabel: "Jade Coin",
      iframe: "/vps4you-jd.html",
      description: "Az alábbi felületen tudsz JD-t rendelni PayPal segítségével.",
      status: "JD Duplázás Inaktív!",
      icon: Sparkles,
      accent: "#A855F7",
    },
  ];

  return (
    <div className="min-h-screen pt-24 pb-32 px-4 sm:px-6 lg:px-8" data-testid="order-page">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-px bg-[#00D2FF]" />
            <span className="font-mono text-xs uppercase tracking-[0.4em] text-[#00D2FF]">
              Rendelés · PayPal
            </span>
            <div className="w-12 h-px bg-[#00D2FF]" />
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-tight mb-6">
            Tölts fel <span className="text-[#00D2FF] neon-text">MD/JD</span> egyenleget
          </h1>
          <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
            Válassz MD vagy JD csomagot az alábbi felületeken. A fizetés PayPal-on keresztül történik a <span className="text-[#00D2FF] font-semibold">vps4you.hu</span> rendszerével — a coinok automatikusan jóváírásra kerülnek a fiókodon.
          </p>
        </div>

        {/* Account status banner */}
        {user ? (
          <div className="max-w-3xl mx-auto mb-12 p-5 border border-[#00D2FF]/30 bg-[#00D2FF]/5 flex items-center gap-4" data-testid="account-banner">
            <ShieldCheck className="w-5 h-5 text-[#00D2FF] shrink-0" />
            <div className="flex-1 text-sm text-slate-300">
              Bejelentkezve: <span className="text-white font-semibold">{user.login}</span>
              <span className="hidden sm:inline"> — a fizetést írd a login nevedre, hogy a coinok a megfelelő fiókra kerüljenek.</span>
            </div>
            <div className="hidden md:flex gap-4 text-right">
              <div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-mono">MD</div>
                <div className="font-mono text-[#00D2FF] font-bold" data-testid="md-balance">{user.coins.toLocaleString()}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-mono">JD</div>
                <div className="font-mono text-purple-400 font-bold" data-testid="jd-balance">{user.jcoins.toLocaleString()}</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto mb-12 p-5 border border-amber-500/30 bg-amber-500/5 flex items-start gap-3" data-testid="login-notice">
            <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-sm text-slate-300">
              A rendelés leadása előtt érdemes{" "}
              <Link to="/belepes" className="text-[#00D2FF] hover:underline">bejelentkezni</Link>
              , hogy könnyebben megadhasd a login nevedet a fizetésnél.
            </div>
          </div>
        )}

        {/* Order widgets */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8" data-testid="order-products">
          {products.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.id}
                data-testid={`order-card-${p.id}`}
                className="group relative bg-[#0A0D14] border border-[#1A2333] hover:border-[#00D2FF]/40 transition-all duration-500 p-6 sm:p-8 clip-angular overflow-hidden flex flex-col"
              >
                <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full blur-3xl opacity-10 group-hover:opacity-25 transition-opacity duration-700"
                  style={{ background: p.accent }} />

                <div className="relative">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-14 h-14 border flex items-center justify-center clip-angular-sm"
                        style={{ borderColor: `${p.accent}66` }}
                      >
                        <Icon className="w-6 h-6" style={{ color: p.accent }} />
                      </div>
                      <div>
                        <h2 className="font-display text-2xl sm:text-3xl font-black text-white">{p.title}</h2>
                        <div className="text-xs uppercase tracking-[0.3em] font-mono mt-1" style={{ color: p.accent }}>
                          {p.colorLabel}
                        </div>
                      </div>
                    </div>
                    <span className="hidden sm:inline px-3 py-1 text-[10px] uppercase tracking-[0.2em] font-mono border border-red-500/40 text-red-400">
                      {p.status}
                    </span>
                  </div>

                  <p className="text-sm text-slate-400 leading-relaxed mb-6">{p.description}</p>

                  {/* vps4you.hu widget via iframe */}
                  <div className="bg-[#050508] border border-[#1A2333] overflow-hidden" data-testid={`widget-${p.id}`}>
                    <iframe
                      src={p.iframe}
                      title={p.title}
                      className="w-full bg-[#0A0D14] block"
                      style={{ minHeight: "420px", border: "0" }}
                      sandbox="allow-scripts allow-forms allow-popups allow-same-origin allow-top-navigation"
                    />
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-xs text-slate-500 font-mono">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    Biztonságos fizetés · PayPal · vps4you.hu
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* How it works */}
        <div className="mt-20 max-w-4xl mx-auto">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white text-center mb-10">
            Hogyan <span className="text-[#00D2FF] neon-text">működik</span>?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { n: "01", t: "Jelentkezz be", d: "Lépj be a weboldalra a játékos fiókoddal." },
              { n: "02", t: "Válassz csomagot", d: "MD (Dragon Coin) vagy JD (Jade Coin) — válaszd ki a kívánt mennyiséget." },
              { n: "03", t: "Fizess PayPal-lal", d: "A vps4you.hu felületén add meg a login nevedet és fizess PayPal-lal." },
              { n: "04", t: "Automatikus jóváírás", d: "Pár percen belül a coinok megjelennek a fiókodon." },
            ].map((s) => (
              <div key={s.n} className="p-5 border border-[#1A2333] clip-angular">
                <div className="font-display text-3xl font-black text-[#00D2FF] neon-text mb-2">{s.n}</div>
                <h3 className="text-white font-bold mb-2 text-sm uppercase tracking-wider">{s.t}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{s.d}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center text-xs text-slate-500">
            <Link to="/profil" className="inline-flex items-center gap-2 hover:text-[#00D2FF] transition-colors" data-testid="back-to-profile">
              Vissza a profilodhoz <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
