import { Swords, Sparkles, CalendarDays, TrendingUp, Shield, Zap } from "lucide-react";

const features = [
  {
    icon: TrendingUp,
    title: "Max Szint",
    value: "105",
    description: "Klasszikus szintrendszer P-szintekkel a végtelen progresszióért.",
    accent: "Lvl",
  },
  {
    icon: Swords,
    title: "100% PvP",
    value: "ARENA",
    description: "Teljes PvP fókusz — minden zónában csata, dicsőség és véres ranglista.",
    accent: "Mode",
  },
  {
    icon: Sparkles,
    title: "Egyedi Kosztümök",
    value: "200+",
    description: "Kézzel rajzolt, exkluzív kosztümök minden osztályhoz és minden eseményhez.",
    accent: "Skin",
  },
  {
    icon: CalendarDays,
    title: "Aktív Rendezvények",
    value: "24/7",
    description: "Heti GM események, klán háborúk, bossok és szezonális versenyek non-stop.",
    accent: "Live",
  },
];

const bonusFeatures = [
  { icon: Shield, label: "Anti-Cheat" },
  { icon: Zap, label: "Alacsony Ping" },
];

export default function FeaturesSection() {
  return (
    <section
      className="relative py-32 px-4 sm:px-6 lg:px-8"
      data-testid="features-section"
    >
      <div className="max-w-7xl mx-auto">
        <div className="mb-16 max-w-2xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-px bg-[#00D2FF]" />
            <span className="font-mono text-xs uppercase tracking-[0.4em] text-[#00D2FF]">
              Szerver Jellemzői
            </span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight">
            Amit más szerverek <span className="text-[#00D2FF] neon-text">nem</span> kínálnak
          </h2>
          <p className="mt-4 text-slate-400 text-base sm:text-lg leading-relaxed">
            Évek tapasztalata, közösségi visszajelzések és a klasszikus Metin2 érték — mind egy szerveren.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                data-testid={`feature-card-${i}`}
                className="group relative bg-[#0A0D14] border border-[#1A2333] hover:border-[#00D2FF]/40 transition-all duration-500 p-6 lg:p-8 clip-angular overflow-hidden"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <div className="absolute top-0 left-0 w-1 h-0 bg-[#00D2FF] group-hover:h-full transition-all duration-500" />
                <div className="absolute -top-12 -right-12 w-40 h-40 bg-[#00D2FF]/5 rounded-full blur-3xl group-hover:bg-[#00D2FF]/15 transition-all duration-700" />

                <div className="relative">
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 border border-[#1A2333] group-hover:border-[#00D2FF]/60 flex items-center justify-center clip-angular-sm transition-colors">
                      <Icon className="w-5 h-5 text-[#00D2FF]" />
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-600 group-hover:text-[#00D2FF] transition-colors">
                      {feature.accent} / 0{i + 1}
                    </span>
                  </div>

                  <div className="font-display text-4xl lg:text-5xl font-black text-white mb-1 leading-none">
                    {feature.value}
                  </div>
                  <h3 className="text-sm uppercase tracking-[0.2em] text-[#00D2FF] mb-3 font-semibold">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{feature.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap gap-3" data-testid="bonus-features">
          {bonusFeatures.map((bf) => {
            const Icon = bf.icon;
            return (
              <div key={bf.label} className="flex items-center gap-2 px-4 py-2 border border-[#1A2333] text-xs uppercase tracking-widest text-slate-400">
                <Icon className="w-3.5 h-3.5 text-[#00D2FF]" /> {bf.label}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
