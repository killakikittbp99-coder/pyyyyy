import { useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { User, Mail, IdCard, Coins, Shield, Lock, Save, Sword, ShoppingCart } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import api, { formatApiError } from "../lib/api";

const classColors = {
  "Harcos": "text-red-400 border-red-500/30",
  "Nindzsa": "text-purple-400 border-purple-500/30",
  "Sura": "text-orange-400 border-orange-500/30",
  "Sámán": "text-emerald-400 border-emerald-500/30",
};

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const [characters, setCharacters] = useState([]);
  const [charsLoading, setCharsLoading] = useState(true);

  const [oldPwd, setOldPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [pwdLoading, setPwdLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    api.get("/me/characters")
      .then((res) => setCharacters(res.data))
      .catch(() => {})
      .finally(() => setCharsLoading(false));
  }, [user]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500">Betöltés...</div>;
  }
  if (!user) {
    return <Navigate to="/belepes" replace />;
  }

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPwd !== confirmPwd) {
      toast.error("A két új jelszó nem egyezik");
      return;
    }
    if (newPwd.length < 6) {
      toast.error("Az új jelszó legalább 6 karakter legyen");
      return;
    }
    setPwdLoading(true);
    try {
      await api.post("/auth/change-password", { old_password: oldPwd, new_password: newPwd });
      toast.success("Jelszó sikeresen módosítva");
      setOldPwd(""); setNewPwd(""); setConfirmPwd("");
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail) || "Hiba a jelszó módosításnál");
    } finally {
      setPwdLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-32 px-4 sm:px-6 lg:px-8" data-testid="profile-page">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-px bg-[#00D2FF]" />
            <span className="font-mono text-xs uppercase tracking-[0.4em] text-[#00D2FF]">
              Saját Panel
            </span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-black text-white leading-tight" data-testid="profile-greeting">
            Üdv, <span className="text-[#00D2FF] neon-text">{user.login}</span>
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Account Info */}
          <div className="lg:col-span-2 bg-[#0A0D14] border border-[#1A2333] p-8 clip-angular" data-testid="account-info">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-2xl font-bold text-white">Fiók adatok</h2>
              <span className="px-3 py-1 text-[10px] uppercase tracking-[0.2em] font-mono border border-emerald-500/40 text-emerald-400">
                {user.status}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <InfoRow icon={User} label="Login" value={user.login} testId="info-login" />
              <InfoRow icon={User} label="Valódi név" value={user.real_name} testId="info-real-name" />
              <InfoRow icon={Mail} label="Email" value={user.email} testId="info-email" />
              <InfoRow icon={IdCard} label="Személyi szám" value={user.social_id} testId="info-social-id" />
              <InfoRow icon={Shield} label="Szerepkör" value={user.role === "admin" ? "Adminisztrátor" : "Játékos"} testId="info-role" />
              <InfoRow icon={Coins} label="Regisztrálva" value={new Date(user.created_at).toLocaleDateString("hu-HU")} testId="info-created" />
            </div>
          </div>

          {/* Coins card */}
          <div className="bg-gradient-to-br from-[#0A0D14] to-[#0F1320] border border-[#00D2FF]/30 p-8 clip-angular relative overflow-hidden" data-testid="coins-card">
            <div className="absolute -top-12 -right-12 w-40 h-40 bg-[#00D2FF]/10 rounded-full blur-3xl" />
            <div className="relative">
              <div className="flex items-center gap-2 mb-4">
                <Coins className="w-5 h-5 text-[#00D2FF]" />
                <span className="text-xs uppercase tracking-[0.3em] text-[#00D2FF] font-mono">Egyenleg</span>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="p-3 border border-[#1A2333] bg-[#050508]/50">
                  <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-mono mb-1">MD</div>
                  <div className="font-display text-2xl font-black text-white neon-text" data-testid="coins-balance">
                    {user.coins.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Dragon Coin</div>
                </div>
                <div className="p-3 border border-purple-500/30 bg-[#050508]/50">
                  <div className="text-[10px] uppercase tracking-[0.2em] text-purple-400 font-mono mb-1">JD</div>
                  <div className="font-display text-2xl font-black text-white" style={{ textShadow: "0 0 12px rgba(168, 85, 247, 0.7)" }} data-testid="jcoins-balance">
                    {user.jcoins.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Jade Coin</div>
                </div>
              </div>
              <Link
                to="/rendeles"
                data-testid="topup-link"
                className="inline-flex items-center justify-center gap-2 w-full px-4 py-3 bg-[#00D2FF]/10 border border-[#00D2FF]/50 text-[#00D2FF] hover:bg-[#00D2FF] hover:text-[#050508] transition-all uppercase tracking-widest text-xs font-bold clip-angular-sm"
              >
                <ShoppingCart className="w-4 h-4" /> Coin Feltöltés (PayPal)
              </Link>
            </div>
          </div>

          {/* Characters */}
          <div className="lg:col-span-2 bg-[#0A0D14] border border-[#1A2333] p-8 clip-angular" data-testid="characters-card">
            <h2 className="font-display text-2xl font-bold text-white mb-6 flex items-center gap-2">
              <Sword className="w-5 h-5 text-[#00D2FF]" /> Karaktereim
            </h2>
            {charsLoading ? (
              <div className="text-slate-500 text-sm">Betöltés...</div>
            ) : characters.length === 0 ? (
              <div className="text-slate-500 text-sm">Még nincs karaktered. Lépj be a játékba és hozz létre egyet!</div>
            ) : (
              <div className="space-y-3" data-testid="characters-list">
                {characters.map((c, i) => (
                  <div
                    key={i}
                    data-testid={`character-${i}`}
                    className="flex items-center justify-between p-4 border border-[#1A2333] hover:border-[#00D2FF]/30 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 border ${classColors[c.char_class] || "border-slate-500/30"} flex items-center justify-center clip-angular-sm font-display font-bold`}>
                        {c.char_class[0]}
                      </div>
                      <div>
                        <div className="text-white font-semibold">{c.name}</div>
                        <div className={`text-xs ${(classColors[c.char_class] || "text-slate-400").split(" ")[0]}`}>{c.char_class}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-[#00D2FF] font-bold">Lvl {c.level}</div>
                      <div className="text-xs text-slate-500 font-mono">{c.playtime_hours}h játszva</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Change Password */}
          <form onSubmit={handleChangePassword} className="bg-[#0A0D14] border border-[#1A2333] p-8 clip-angular space-y-4" data-testid="change-password-form">
            <h2 className="font-display text-2xl font-bold text-white mb-2 flex items-center gap-2">
              <Lock className="w-5 h-5 text-[#00D2FF]" /> Jelszó módosítás
            </h2>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400 mb-2 block font-mono">Jelenlegi jelszó</label>
              <input type="password" required value={oldPwd} onChange={(e) => setOldPwd(e.target.value)}
                data-testid="old-password"
                className="w-full px-4 py-3 bg-[#050508] border border-[#1A2333] focus:border-[#00D2FF] focus:ring-1 focus:ring-[#00D2FF] text-white text-sm outline-none" />
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400 mb-2 block font-mono">Új jelszó</label>
              <input type="password" required minLength={6} value={newPwd} onChange={(e) => setNewPwd(e.target.value)}
                data-testid="new-password"
                className="w-full px-4 py-3 bg-[#050508] border border-[#1A2333] focus:border-[#00D2FF] focus:ring-1 focus:ring-[#00D2FF] text-white text-sm outline-none" />
            </div>
            <div>
              <label className="text-xs uppercase tracking-[0.2em] text-slate-400 mb-2 block font-mono">Új jelszó megerősítése</label>
              <input type="password" required minLength={6} value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)}
                data-testid="confirm-new-password"
                className="w-full px-4 py-3 bg-[#050508] border border-[#1A2333] focus:border-[#00D2FF] focus:ring-1 focus:ring-[#00D2FF] text-white text-sm outline-none" />
            </div>
            <button type="submit" disabled={pwdLoading} data-testid="change-password-submit"
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-[#00D2FF]/10 border border-[#00D2FF]/50 text-[#00D2FF] hover:bg-[#00D2FF] hover:text-[#050508] disabled:opacity-50 transition-all uppercase tracking-widest text-xs font-bold clip-angular-sm">
              <Save className="w-4 h-4" /> {pwdLoading ? "Mentés..." : "Mentés"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value, testId }) {
  return (
    <div className="flex items-start gap-3" data-testid={testId}>
      <div className="w-9 h-9 border border-[#1A2333] flex items-center justify-center clip-angular-sm shrink-0 mt-0.5">
        <Icon className="w-4 h-4 text-[#00D2FF]" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-mono">{label}</div>
        <div className="text-white text-sm font-medium truncate">{value}</div>
      </div>
    </div>
  );
}
