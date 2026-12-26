import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { Footer } from '../components/Footer';
import { HangmanPreviewCard } from '../components/HangmanPreviewCard';
import { HeroBanner } from '../components/HeroBanner';
import { MemeArenaSection } from '../components/MemeArenaSection';
import { MemoryMatchHubSection } from '../components/MemoryMatchHubSection';
import { Navbar } from '../components/Navbar';
import { WordlePreviewCard } from '../components/WordlePreviewCard';

export function ArcadePopHubScreen() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const target = document.querySelector(location.hash);
      target?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [location.hash]);

  return (
    <div className="min-h-screen flex flex-col bg-light-background text-light-on-background">
      <Navbar mode="hub" />

      <main id="top" className="flex-1 flex flex-col">
        <HeroBanner />

        {/* Band 1: Single-Player Games Section */}
        <section id="single-player" className="bg-light-background border-b-2 border-ink-border">
          {/* Folder Tab Strip */}
          <div className="bg-light-surface-container border-b-2 border-ink-border px-gutter-md md:px-page-margin py-gutter-sm">
            <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-gutter-sm">
              <span className="font-label text-label-md text-light-on-surface">
                SECTION 01 // SINGLE-PLAYER ARCADE
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                WORDLE • HANGMAN • 30-TILE MEMORY
              </span>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-gutter-md md:px-page-margin py-section flex flex-col gap-gutter-xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-background">
                  Single-Player Arcade
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Pick a solo challenge to build your daily streak and earn XP.
                </p>
              </div>
              <span className="font-label text-label-md text-light-on-surface bg-light-surface border-2 border-ink-border rounded-full px-gutter-md py-gutter-xs arcade-shadow-sm self-start md:self-auto">
                3 SOLO MODES
              </span>
            </div>

            {/* Wordle + Hangman Two-Column Featured Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl items-stretch">
              <WordlePreviewCard />
              <HangmanPreviewCard />
            </div>

            {/* Memory Game: 30-Item Grid */}
            <MemoryMatchHubSection />
          </div>
        </section>

        {/* Band 2: Multiplayer Meme Game Arena */}
        <MemeArenaSection />
      </main>

      <Footer />
    </div>
  );
}
