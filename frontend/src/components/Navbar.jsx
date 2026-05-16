import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, LogOut, User, Swords, ShoppingCart } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

const navLinks = [
  { to: "/", label: "Főoldal" },
  { to: "/hirek", label: "Hírek" },
  { to: "/ranglista", label: "Ranglista" },
  { to: "/letoltes", label: "Letöltés" },
  { to: "/rendeles", label: "Rendelés" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/");
  };

  return (
    <header
      className="sticky top-0 z-50 backdrop-blur-xl bg-[#050508]/85 border-b border-[#1A2333]"
      data-testid="navbar"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group" data-testid="logo-link">
          <div className="w-9 h-9 border border-[#00D2FF]/60 flex items-center justify-center clip-angular-sm group-hover:bg-[#00D2FF]/10 transition-colors">
            <Swords className="w-4 h-4 text-[#00D2FF]" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display text-[#00D2FF] text-base tracking-[0.2em] neon-text">ARKAN2</span>
            <span className="text-[10px] text-slate-500 tracking-[0.4em] mt-0.5">P V P&nbsp;&nbsp;S E R V E R</span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1" data-testid="desktop-nav">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              data-testid={`nav-${link.label.toLowerCase()}`}
              className={({ isActive }) =>
                `px-4 py-2 text-sm uppercase tracking-widest transition-colors ${
                  isActive
                    ? "text-[#00D2FF]"
                    : "text-slate-400 hover:text-white"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <Link to="/profil" data-testid="profile-link" className="flex items-center gap-2 px-3 py-1.5 text-sm text-slate-300 hover:text-[#00D2FF] transition-colors">
                <User className="w-4 h-4 text-[#00D2FF]" />
                <span data-testid="user-info">{user.login}</span>
              </Link>
              <button
                onClick={handleLogout}
                data-testid="logout-button"
                className="px-3 py-1.5 text-xs uppercase tracking-wider border border-[#1A2333] hover:border-[#00D2FF]/50 text-slate-400 hover:text-white transition-colors flex items-center gap-2"
              >
                <LogOut className="w-3.5 h-3.5" /> Kilépés
              </button>
            </>
          ) : (
            <>
              <Link
                to="/belepes"
                data-testid="login-link"
                className="px-4 py-2 text-xs uppercase tracking-widest text-slate-300 hover:text-white transition-colors"
              >
                Belépés
              </Link>
              <Link
                to="/regisztracio"
                data-testid="register-link"
                className="px-4 py-2 text-xs uppercase tracking-widest border border-[#00D2FF] text-[#00D2FF] hover:bg-[#00D2FF] hover:text-[#050508] transition-all shadow-[0_0_15px_rgba(0,210,255,0.3)]"
              >
                Regisztráció
              </Link>
            </>
          )}
        </div>

        <button
          className="md:hidden text-white p-2"
          onClick={() => setOpen(!open)}
          data-testid="mobile-menu-toggle"
          aria-label="Menu"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-[#1A2333] bg-[#050508]" data-testid="mobile-menu">
          <nav className="flex flex-col p-4 gap-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `px-4 py-3 text-sm uppercase tracking-widest border-l-2 ${
                    isActive
                      ? "text-[#00D2FF] border-[#00D2FF]"
                      : "text-slate-400 border-transparent"
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <div className="pt-3 mt-2 border-t border-[#1A2333] flex flex-col gap-2">
              {user ? (
                <>
                  <Link to="/profil" onClick={() => setOpen(false)} className="px-4 py-2.5 text-sm uppercase tracking-wider border border-[#00D2FF]/50 text-[#00D2FF] flex items-center gap-2 justify-center">
                    <User className="w-4 h-4" /> Profil ({user.login})
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2.5 text-sm uppercase tracking-wider border border-[#1A2333] text-slate-300 flex items-center gap-2 justify-center"
                  >
                    <LogOut className="w-4 h-4" /> Kilépés
                  </button>
                </>
              ) : (
                <>
                  <Link to="/belepes" onClick={() => setOpen(false)} className="px-4 py-2.5 text-sm uppercase tracking-wider text-center text-slate-300 border border-[#1A2333]">
                    Belépés
                  </Link>
                  <Link to="/regisztracio" onClick={() => setOpen(false)} className="px-4 py-2.5 text-sm uppercase tracking-wider border border-[#00D2FF] text-[#00D2FF] text-center">
                    Regisztráció
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
