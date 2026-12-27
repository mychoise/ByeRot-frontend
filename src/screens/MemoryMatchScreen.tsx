import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  useCompareMemoryMutation,
  useStartMemoryMutation,
  type MemoryCardItem,
} from '../api/queries';
import { FloatingArcadeBg } from '../components/FloatingArcadeBg';
import { MemoryBoard } from '../components/MemoryBoard';
import { Navbar } from '../components/Navbar';
import { useArcadeStore } from '../store/arcadeStore';

export function MemoryMatchScreen() {
  const userId = useArcadeStore((state) => state.userId);
  const addXp = useArcadeStore((state) => state.addXp);

  const startMemoryMutation = useStartMemoryMutation();
  const compareMemoryMutation = useCompareMemoryMutation();

  const [backendCards, setBackendCards] = useState<MemoryCardItem[] | undefined>(undefined);
  const [pairs, setPairs] = useState(0);
  const [moves, setMoves] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [boardVersion, setBoardVersion] = useState(0);

  const startNewGame = useCallback(() => {
    setCompleted(false);
    setErrorMsg(null);
    setPairs(0);
    setMoves(0);

    startMemoryMutation.mutate(userId, {
      onSuccess: (cards) => {
        setBackendCards(cards);
        setBoardVersion((v) => v + 1);
      },
      onError: () => {
        setErrorMsg('Could not connect to Memory Match backend (localhost:3000). Showing offline board.');
      },
    });
  }, [startMemoryMutation, userId]);

  useEffect(() => {
    startMemoryMutation.mutate(userId, {
      onSuccess: (cards) => {
        setBackendCards(cards);
        setBoardVersion((v) => v + 1);
      },
      onError: () => {
        setErrorMsg('Could not connect to Memory Match backend (localhost:3000). Showing offline board.');
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const handleComparePair = useCallback(
    async (firstValue: number, secondValue: number) => {
      const res = await compareMemoryMutation.mutateAsync({
        userId,
        firstValue,
        secondValue,
      });
      if ('isMatch' in res) {
        return res.isMatch;
      }
      return firstValue === secondValue;
    },
    [compareMemoryMutation, userId],
  );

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
                  onClick={startNewGame}
                  disabled={startMemoryMutation.isPending}
                  className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs bg-light-tertiary text-light-on-tertiary border-2 border-ink-border rounded-full font-label text-label-md arcade-shadow-sm arcade-press transition-transform duration-state-change ease-state-change cursor-pointer disabled:opacity-60"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    shuffle
                  </span>
                  <span>{startMemoryMutation.isPending ? 'Loading...' : 'Shuffle Board'}</span>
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

          {errorMsg && (
            <div className="bg-light-error-container text-light-on-error-container border-2 border-ink-border rounded-lg px-gutter-md py-gutter-sm font-label text-label-sm">
              {errorMsg}
            </div>
          )}

          <MemoryBoard
            key={boardVersion}
            backendCards={backendCards}
            onComparePair={backendCards ? handleComparePair : undefined}
            onStatsChange={handleStatsChange}
          />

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
