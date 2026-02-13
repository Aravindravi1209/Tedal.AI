import { t } from "../../content/copy";
import { useLearning } from "../../context/LearningContext";
import LanguageToggle from "./LanguageToggle";
import Navigation from "./Navigation";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { language } = useLearning();

  return (
    <div className="relative min-h-screen px-4 py-6 md:px-8">
      <div className="hero-sun" />
      <div className="circle-burst" />
      <div className="mx-auto grid w-full max-w-6xl gap-4">
        <header className="relative overflow-hidden rounded-[32px] border border-white/10 bg-gradient-to-br from-electric-blue/30 to-neon-pink/20 p-6 text-white shadow-2xl">
          <div className="floating-panel panel-glow relative rounded-3xl border border-white/10 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="font-display text-4xl tracking-tight">{t("appTitle", language)}</h1>
                <p className="mt-1 text-lg text-bright-yellow">{t("moduleTitle", language)}</p>
                <div className="mt-4 flex flex-wrap gap-3 text-xs uppercase tracking-[0.4em] text-white/70">
                  <span className="rounded-full border border-white/50 px-3 py-1">Desi Tamil Journey</span>
                  <span className="rounded-full border border-white/20 px-3 py-1">AI vs Automation</span>
                </div>
              </div>
              <div className="grid gap-3">
                <LanguageToggle />
                <div className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs">
                  <span className="h-3 w-3 rounded-full bg-mint pulse-ring" />
                  Vibe: Energetic Discovery
                </div>
              </div>
            </div>
            <p className="mt-5 text-sm text-white/80">
              Tamil-inspired exploration: dynamic story scenes, mentor chat outcomes, and rapid sandbox quizzes built for curious learners.
            </p>
          </div>
        </header>
        <Navigation />
        {children}
      </div>
    </div>
  );
}
