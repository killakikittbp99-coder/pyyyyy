import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { UserPlus, Mail, Lock, User as UserIcon } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { formatApiError } from "../lib/api";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(email, username, password);
      toast.success(`Üdvözlünk, ${username}! Sikeres regisztráció.`);
      navigate("/");
    } catch (err) {
      const msg = formatApiError(err.response?.data?.detail) || "Sikertelen regisztráció";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-24 relative" data-testid="register-page">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(0,210,255,0.08),transparent_60%)]" />

      <div className="relative w-full max-w-md">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-8 h-px bg-[#00D2FF]" />
            <span className="font-mono text-xs uppercase tracking-[0.4em] text-[#00D2FF]">
              Új Hős
            </span>
            <div className="w-8 h-px bg-[#00D2FF]" />
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-white mb-2">
            Csatlakozz a <span className="text-[#00D2FF] neon-text">harchoz</span>
          </h1>
          <p className="text-sm text-slate-400">Hozz létre fiókot és lépj be Arkan világába</p>
        </div>

        <form
          onSubmit={handleSubmit}
          data-testid="register-form"
          className="bg-[#0A0D14] border border-[#1A2333] p-8 clip-angular space-y-5"
        >
          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400 mb-2 block font-mono">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                data-testid="register-email"
                placeholder="hos@arkan2.hu"
                className="w-full pl-10 pr-4 py-3 bg-[#050508] border border-[#1A2333] focus:border-[#00D2FF] focus:ring-1 focus:ring-[#00D2FF] text-white text-sm outline-none transition-all"
              />
            </div>
          </div>

          <div>
            <label className="text-xs uppercase tracking-[0.2em] text-slate-400 mb-2 block font-mono">
              Felhasználónév
            </label>
            <div className="relative">
              <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                required
                minLength={3}
                maxLength={24}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                data-testid="register-username"
                placeholder="HosNevem"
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
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                data-testid="register-password"
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 bg-[#050508] border border-[#1A2333] focus:border-[#00D2FF] focus:ring-1 focus:ring-[#00D2FF] text-white text-sm outline-none transition-all"
              />
            </div>
            <p className="text-xs text-slate-500 mt-2">Min. 6 karakter</p>
          </div>

          {error && (
            <div className="text-sm text-red-400 border border-red-500/30 bg-red-500/5 px-4 py-2.5" data-testid="register-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            data-testid="register-submit"
            className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-[#00D2FF] text-[#050508] font-bold uppercase tracking-[0.2em] text-sm hover:bg-[#33DBFF] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_0_25px_rgba(0,210,255,0.4)] clip-angular-sm"
          >
            <UserPlus className="w-4 h-4" />
            {loading ? "Regisztráció..." : "Regisztráció"}
          </button>

          <div className="text-center text-sm text-slate-400 pt-4 border-t border-[#1A2333]">
            Van már fiókod?{" "}
            <Link to="/belepes" className="text-[#00D2FF] hover:underline" data-testid="login-link-from-register">
              Lépj be
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
