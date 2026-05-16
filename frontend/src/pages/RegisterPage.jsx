import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { UserPlus, Mail, Lock, User as UserIcon, IdCard } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import api, { formatApiError } from "../lib/api";

const SITE_KEY = process.env.REACT_APP_RECAPTCHA_SITE_KEY;

function loadRecaptchaScript() {
  if (window.grecaptcha && window.grecaptcha.render) return Promise.resolve();
  if (window.__recaptchaReady) return window.__recaptchaReady;
  if (window.__recaptchaLoading) return window.__recaptchaLoading;
  window.__recaptchaLoading = new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = "https://www.google.com/recaptcha/api.js?render=explicit";
    s.async = true;
    s.defer = true;
    s.onload = () => {
      const check = () => {
        if (window.grecaptcha && window.grecaptcha.render) resolve();
        else setTimeout(check, 100);
      };
      check();
    };
    document.head.appendChild(s);
  });
  return window.__recaptchaLoading;
}

export default function RegisterPage() {
  const [form, setForm] = useState({
    login: "", real_name: "", email: "", social_id: "",
    password: "", confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [siteKey, setSiteKey] = useState(SITE_KEY || "");
  const captchaRef = useRef(null);
  const widgetId = useRef(null);
  const { register } = useAuth();
  const navigate = useNavigate();

  // Fetch site key from backend if not in env, then render reCAPTCHA
  useEffect(() => {
    let cancelled = false;
    (async () => {
      let key = siteKey;
      if (!key) {
        try {
          const { data } = await api.get("/config");
          key = data.recaptcha_site_key;
          if (!cancelled) setSiteKey(key);
        } catch (e) {
          /* ignore */
        }
      }
      if (!key) return;
      await loadRecaptchaScript();
      if (cancelled || !captchaRef.current || widgetId.current !== null) return;
      try {
        widgetId.current = window.grecaptcha.render(captchaRef.current, {
          sitekey: key,
          theme: "dark",
        });
      } catch (e) {
        /* already rendered or other - ignore */
      }
    })();
    return () => { cancelled = true; };
    // eslint-disable-next-line
  }, []);

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      const msg = "A két jelszó nem egyezik";
      setError(msg); toast.error(msg); return;
    }
    if (!/^[0-9]{7}$/.test(form.social_id)) {
      const msg = "A személyi szám pontosan 7 számjegyből álljon";
      setError(msg); toast.error(msg); return;
    }
    const token = widgetId.current !== null && window.grecaptcha
      ? window.grecaptcha.getResponse(widgetId.current)
      : "";
    if (!token) {
      const msg = "Pipáld be a reCAPTCHA-t";
      setError(msg); toast.error(msg); return;
    }

    setLoading(true);
    try {
      const u = await register({ ...form, recaptchaToken: token });
      toast.success(`Üdvözlünk, ${u.login}! Sikeres regisztráció.`);
      navigate("/profil");
    } catch (err) {
      const msg = formatApiError(err.response?.data?.detail) || "Sikertelen regisztráció";
      setError(msg); toast.error(msg);
      if (window.grecaptcha && widgetId.current !== null) {
        window.grecaptcha.reset(widgetId.current);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-24 relative" data-testid="register-page">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(0,210,255,0.08),transparent_60%)]" />

      <div className="relative w-full max-w-lg">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-8 h-px bg-[#00D2FF]" />
            <span className="font-mono text-xs uppercase tracking-[0.4em] text-[#00D2FF]">Új Hős</span>
            <div className="w-8 h-px bg-[#00D2FF]" />
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-white mb-2">
            Csatlakozz a <span className="text-[#00D2FF] neon-text">harchoz</span>
          </h1>
          <p className="text-sm text-slate-400">Hozz létre fiókot és lépj be Arkan világába</p>
        </div>

        <form onSubmit={handleSubmit} data-testid="register-form" className="bg-[#0A0D14] border border-[#1A2333] p-8 clip-angular space-y-4">
          <Field label="Login (felhasználónév, 4-16 karakter)" icon={UserIcon}>
            <input type="text" required minLength={4} maxLength={16} value={form.login}
              onChange={update("login")} data-testid="register-login" placeholder="harcos99" autoComplete="username"
              className="w-full pl-10 pr-4 py-3 bg-[#050508] border border-[#1A2333] focus:border-[#00D2FF] focus:ring-1 focus:ring-[#00D2FF] text-white text-sm outline-none transition-all" />
          </Field>

          <Field label="Valódi név (max 16 karakter)" icon={UserIcon}>
            <input type="text" required minLength={2} maxLength={16} value={form.real_name}
              onChange={update("real_name")} data-testid="register-real-name" placeholder="Kovács János"
              className="w-full pl-10 pr-4 py-3 bg-[#050508] border border-[#1A2333] focus:border-[#00D2FF] focus:ring-1 focus:ring-[#00D2FF] text-white text-sm outline-none transition-all" />
          </Field>

          <Field label="Email" icon={Mail}>
            <input type="email" required value={form.email} maxLength={100}
              onChange={update("email")} data-testid="register-email" placeholder="hos@arkan2.hu" autoComplete="email"
              className="w-full pl-10 pr-4 py-3 bg-[#050508] border border-[#1A2333] focus:border-[#00D2FF] focus:ring-1 focus:ring-[#00D2FF] text-white text-sm outline-none transition-all" />
          </Field>

          <Field label="Személyi szám (7 számjegy)" icon={IdCard}>
            <input type="text" required maxLength={7} pattern="[0-9]{7}" inputMode="numeric"
              value={form.social_id} onChange={update("social_id")} data-testid="register-social-id" placeholder="1234567"
              className="w-full pl-10 pr-4 py-3 bg-[#050508] border border-[#1A2333] focus:border-[#00D2FF] focus:ring-1 focus:ring-[#00D2FF] text-white text-sm outline-none transition-all" />
          </Field>

          <Field label="Jelszó (min 6 karakter)" icon={Lock}>
            <input type="password" required minLength={6} value={form.password}
              onChange={update("password")} data-testid="register-password" placeholder="••••••••" autoComplete="new-password"
              className="w-full pl-10 pr-4 py-3 bg-[#050508] border border-[#1A2333] focus:border-[#00D2FF] focus:ring-1 focus:ring-[#00D2FF] text-white text-sm outline-none transition-all" />
          </Field>

          <Field label="Jelszó megerősítése" icon={Lock}>
            <input type="password" required minLength={6} value={form.confirmPassword}
              onChange={update("confirmPassword")} data-testid="register-confirm-password" placeholder="••••••••" autoComplete="new-password"
              className="w-full pl-10 pr-4 py-3 bg-[#050508] border border-[#1A2333] focus:border-[#00D2FF] focus:ring-1 focus:ring-[#00D2FF] text-white text-sm outline-none transition-all" />
          </Field>

          <div className="flex justify-center pt-2" data-testid="recaptcha-container">
            <div ref={captchaRef} />
          </div>

          {error && (
            <div className="text-sm text-red-400 border border-red-500/30 bg-red-500/5 px-4 py-2.5" data-testid="register-error">
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} data-testid="register-submit"
            className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-[#00D2FF] text-[#050508] font-bold uppercase tracking-[0.2em] text-sm hover:bg-[#33DBFF] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_0_25px_rgba(0,210,255,0.4)] clip-angular-sm">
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

function Field({ label, icon: Icon, children }) {
  return (
    <div>
      <label className="text-xs uppercase tracking-[0.2em] text-slate-400 mb-2 block font-mono">{label}</label>
      <div className="relative">
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        {children}
      </div>
    </div>
  );
}
