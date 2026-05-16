import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { LogIn, User as UserIcon, Lock } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { formatApiError } from "../lib/api";

export default function LoginPage() {
  const [loginField, setLoginField] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const u = await login(loginField, password);
      toast.success(`Üdv újra, ${u.login}!`);
      navigate("/profil");
    } catch (err) {
      const msg = formatApiError(err.response?.data?.detail) || "Sikertelen belépés";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-24 relative" data-testid="login-page">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(0,210,255,0.08),transparent_60%)]" />

      <div className="relative w-full max-w-md">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-8 h-px bg-[#00D2FF]" />
            <span className="font-mono text-xs uppercase tracking-[0.4em] text-[#00D2FF]">
              Belépés
            </span>
            <div className="w-8 h-px bg-[#00D2FF]" />
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-white mb-2">
            Üdv újra, <span className="text-[#00D2FF] neon-text">harcos</span>
          </h1>
          <p className="text-sm text-slate-400">Lépj be a fiókodba</p>
        </div>

        <form onSubmit={handleSubmit} data-testid="login-form" className="bg-[#0A0D14] border border-[#1A2333] p-8 clip-angular space-y-5">
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400 mb-2 block font-mono">
              Login vagy Email
            </label>
            <div className="relative">
              <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text" required value={loginField}
                onChange={(e) => setLoginField(e.target.value)}
                data-testid="login-identifier"
                placeholder="harcos99 vagy hos@arkan2.hu"
                autoComplete="username"
                className="w-full pl-10 pr-4 py-3 bg-[#050508] border border-[#1A2333] focus:border-[#00D2FF] focus:ring-1 focus:ring-[#00D2FF] text-white text-sm outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400 mb-2 block font-mono">
              Jelszó
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="password" required value={password}
                onChange={(e) => setPassword(e.target.value)}
                data-testid="login-password"
                placeholder="••••••••"
                autoComplete="current-password"
                className="w-full pl-10 pr-4 py-3 bg-[#050508] border border-[#1A2333] focus:border-[#00D2FF] focus:ring-1 focus:ring-[#00D2FF] text-white text-sm outline-none transition-all"
              />
            </div>
          </div>

          {error && (
            <div className="text-sm text-red-400 border border-red-500/30 bg-red-500/5 px-4 py-2.5" data-testid="login-error">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} data-testid="login-submit"
            className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-[#00D2FF] text-[#050508] font-bold uppercase tracking-[0.2em] text-sm hover:bg-[#33DBFF] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_0_25px_rgba(0,210,255,0.4)] clip-angular-sm">
            <LogIn className="w-4 h-4" />
            {loading ? "Belépés..." : "Belépés"}
          </button>

          <div className="text-center text-sm text-slate-400 pt-4 border-t border-[#1A2333]">
            Nincs fiókod?{" "}
            <Link to="/regisztracio" className="text-[#00D2FF] hover:underline" data-testid="register-link-from-login">
              Regisztrálj
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
