import { useCallback, useState } from 'react';
import { Link } from 'react-router';
import { FloatingArcadeBg } from '../components/FloatingArcadeBg';
import { MemoryBoard } from '../components/MemoryBoard';
import { Navbar } from '../components/Navbar';
import { useArcadeStore } from '../store/arcadeStore';

export function MemoryMatchScreen() {
  const addXp = useArcadeStore((state) => state.addXp);
  const [pairs, setPairs] = useState(2);
  const [moves, setMoves] = useState(6);
  const [resetSignal, setResetSignal] = useState(0);
  const [completed, setCompleted] = useState(false);

  const handleStatsChange = useCallback(
    (nextPairs: number, nextMoves: number) => {
      setPairs(nextPairs);
      setMoves(nextMoves);
      if (nextPairs === 15 && !completed) {
        addXp(200);
        setCompleted(true);
      }
    },
    [addXp, completed],
  );

  const handleReset = () => {
    setCompleted(false);
    setResetSignal((n) => n + 1);
  };

  const progressWidth = `${Math.round((pairs / 15) * 1000) / 10}%`;

  return (
    <div className="min-h-screen flex flex-col bg-light-background text-light-on-background">
      <Navbar mode="game" activeGame="memory-match" />

      <main className="relative arcade-dot-bg flex-1 flex items-center justify-center px-gutter-md md:px-page-margin py-gutter-xl overflow-hidden">
        <FloatingArcadeBg variant="memory" />

        <section className="relative z-10 arcade-stage-in w-full max-w-3xl bg-panel-memory text-light-on-surface border-2 border-ink-border rounded-xl p-gutter-lg arcade-shadow flex flex-col gap-gutter-lg">
          <header className="flex flex-col gap-gutter-md border-b-2 border-ink-border pb-gutter-md">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-sm text-light-tertiary">
                  30 ITEMS • 3–4–3 LAYOUT • 15 PAIRS
                </span>
                <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
                  Memory Match
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-gutter-sm">
                <span className="px-gutter-md py-gutter-xs bg-light-surface border-2 border-ink-border rounded-full font-label text-label-md tabular-nums arcade-shadow-sm">
                  PAIRS: <span>{pairs}</span>/15
                </span>
                <span className="px-gutter-md py-gutter-xs bg-light-surface border-2 border-ink-border rounded-full font-label text-label-md tabular-nums arcade-shadow-sm">
                  MOVES: <span>{String(moves).padStart(2, '0')}</span>
                </span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs bg-light-tertiary text-light-on-tertiary border-2 border-ink-border rounded-full font-label text-label-md arcade-shadow-sm arcade-press transition-transform duration-state-change ease-state-change cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    shuffle
                  </span>
                  <span>Shuffle Board</span>
                </button>
              </div>
            </div>

            {/* Pairs Progress Track */}
            <div
              className="w-full h-3 bg-light-surface border-2 border-ink-border rounded-full overflow-hidden arcade-shadow-sm"
              role="progressbar"
              aria-label="Matched pairs progress"
              aria-valuemin={0}
              aria-valuemax={15}
              aria-valuenow={pairs}
            >
              <div className="h-full bg-success transition-all duration-300" style={{ width: progressWidth }} />
            </div>
          </header>

          <MemoryBoard resetSignal={resetSignal} onStatsChange={handleStatsChange} />

          {completed && (
            <div className="bg-light-surface border-2 border-ink-border rounded-lg p-gutter-md arcade-shadow-sm flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-title-lg text-light-on-surface">All 15 Pairs Matched!</span>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  +200 XP added — head to the Meme Arena to cast your vote!
                </span>
              </div>
              <Link
                to="/#meme-arena"
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary border-2 border-ink-border rounded-full font-label text-label-md arcade-shadow-sm arcade-press transition-transform duration-state-change ease-state-change"
              >
                <span>Back to Meme Arena</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  arrow_forward
                </span>
              </Link>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
