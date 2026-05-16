import { Link } from "react-router-dom";
import { Swords, MessageCircle, Youtube, Facebook } from "lucide-react";

export default function Footer() {
  return (
    <footer className="relative z-10 mt-32 border-t border-[#1A2333] bg-[#050508]" data-testid="footer">
      <div className="cyber-line opacity-50" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-4 gap-12">
        <div className="md:col-span-2">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 border border-[#00D2FF]/60 flex items-center justify-center clip-angular-sm">
              <Swords className="w-5 h-5 text-[#00D2FF]" />
            </div>
            <div>
              <div className="font-display text-[#00D2FF] text-lg tracking-[0.2em] neon-text">ARKAN2</div>
              <div className="text-[10px] text-slate-500 tracking-[0.4em]">P V P&nbsp;&nbsp;S E R V E R</div>
            </div>
          </div>
          <p className="text-sm text-slate-400 max-w-md leading-relaxed">
            A legintenzívebb magyar Metin2 PvP élmény. Csatlakozz a sárkány klánhoz és írd be a neved az örökkévalóságba.
          </p>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-[0.3em] text-[#00D2FF] mb-4">Menü</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/" className="text-slate-400 hover:text-white transition-colors">Főoldal</Link></li>
            <li><Link to="/hirek" className="text-slate-400 hover:text-white transition-colors">Hírek</Link></li>
            <li><Link to="/ranglista" className="text-slate-400 hover:text-white transition-colors">Ranglista</Link></li>
            <li><Link to="/letoltes" className="text-slate-400 hover:text-white transition-colors">Letöltés</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-[0.3em] text-[#00D2FF] mb-4">Közösség</h4>
          <div className="flex gap-3">
            <a href="#" aria-label="Discord" className="w-10 h-10 border border-[#1A2333] hover:border-[#00D2FF]/60 hover:bg-[#00D2FF]/5 flex items-center justify-center transition-all" data-testid="social-discord">
              <MessageCircle className="w-4 h-4 text-slate-400" />
            </a>
            <a href="#" aria-label="YouTube" className="w-10 h-10 border border-[#1A2333] hover:border-[#00D2FF]/60 hover:bg-[#00D2FF]/5 flex items-center justify-center transition-all" data-testid="social-youtube">
              <Youtube className="w-4 h-4 text-slate-400" />
            </a>
            <a href="#" aria-label="Facebook" className="w-10 h-10 border border-[#1A2333] hover:border-[#00D2FF]/60 hover:bg-[#00D2FF]/5 flex items-center justify-center transition-all" data-testid="social-facebook">
              <Facebook className="w-4 h-4 text-slate-400" />
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-[#1A2333]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col md:flex-row justify-between items-center gap-2 text-xs text-slate-500">
          <span>© {new Date().getFullYear()} Arkan2 PvP. Minden jog fenntartva.</span>
          <span className="font-mono tracking-wider">v05.08 — STATUS: <span className="text-emerald-400">ONLINE</span></span>
        </div>
      </div>
    </footer>
  );
}
