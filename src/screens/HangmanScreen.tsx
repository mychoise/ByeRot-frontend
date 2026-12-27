import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useGuessHangmanMutation, useStartHangmanMutation } from '../api/queries';
import { FloatingArcadeBg } from '../components/FloatingArcadeBg';
import { Navbar } from '../components/Navbar';
import { QwertyKeyboard, type KeyState } from '../components/QwertyKeyboard';
import { useArcadeStore } from '../store/arcadeStore';

const MAX_FALSE_TRIES = 8;

export function HangmanScreen() {
  const userId = useArcadeStore((state) => state.userId);
  const addXp = useArcadeStore((state) => state.addXp);

  const startHangmanMutation = useStartHangmanMutation();
  const guessHangmanMutation = useGuessHangmanMutation();

  const [secret, setSecret] = useState('');
  const [revealedLetters, setRevealedLetters] = useState<string[]>([]);
  const [states, setStates] = useState<Record<string, KeyState>>({});
  const [lives, setLives] = useState(MAX_FALSE_TRIES);
  const [gameOver, setGameOver] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [completeBanner, setCompleteBanner] = useState<{ title: string; subtitle: string } | null>(null);

  const misses = MAX_FALSE_TRIES - lives;

  const startNewGame = useCallback(() => {
    setStates({});
    setLives(MAX_FALSE_TRIES);
    setGameOver(false);
    setCompleteBanner(null);
    setErrorMsg(null);
    setRevealedLetters([]);

    startHangmanMutation.mutate(userId, {
      onSuccess: (data) => {
        const word = data.word.toUpperCase();
        setSecret(word);
        setRevealedLetters(Array(word.length).fill(''));
      },
      onError: () => {
        setErrorMsg('Could not connect to Hangman backend (localhost:3000).');
      },
    });
  }, [startHangmanMutation, userId]);

  useEffect(() => {
    startHangmanMutation.mutate(userId, {
      onSuccess: (data) => {
        const word = data.word.toUpperCase();
        setSecret(word);
        setRevealedLetters(Array(word.length).fill(''));
      },
      onError: () => {
        setErrorMsg('Could not connect to Hangman backend (localhost:3000).');
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const handleGuess = useCallback(
    (key: string) => {
      if (gameOver || states[key] || lives <= 0 || !secret || guessHangmanMutation.isPending) return;

      guessHangmanMutation.mutate(
        { userId, letter: key },
        {
          onSuccess: (data) => {
            if ('word' in data) {
              const target = data.word.toUpperCase();
              setSecret(target);
              setLives(0);
              setGameOver(true);
              setCompleteBanner({
                title: `Out of lives — Phrase was "${target}"`,
                subtitle: 'Try a New Phrase or jump into Memory Match next.',
              });
              return;
            }

            if ('message' in data) {
              return;
            }

            if (data.correct) {
              const nextStates: Record<string, KeyState> = { ...states, [key]: 'correct' };
              const nextRevealed = [...revealedLetters];
              data.position.forEach((pos) => {
                nextRevealed[pos] = key;
              });
              setStates(nextStates);
              setRevealedLetters(nextRevealed);

              const solved = nextRevealed.every((ch) => ch !== '');
              if (solved) {
                setGameOver(true);
                addXp(120);
                setCompleteBanner({
                  title: `Rescued "${secret}"!`,
                  subtitle: '+120 XP added to your ArcadePop profile.',
                });
              }
            } else {
              const nextStates: Record<string, KeyState> = { ...states, [key]: 'absent' };
              const nextLives = Math.max(0, lives - 1);
              setStates(nextStates);
              setLives(nextLives);

              if (nextLives === 0) {
                setGameOver(true);
                setCompleteBanner({
                  title: `Out of lives — Phrase was "${secret}"`,
                  subtitle: 'Try a New Phrase or jump into Memory Match next.',
                });
              }
            }
          },
          onError: () => {
            setErrorMsg('Failed to submit letter guess. Check backend connection.');
          },
        },
      );
    },
    [addXp, gameOver, guessHangmanMutation, lives, revealedLetters, secret, states, userId],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toUpperCase();
      if (/^[A-Z]$/.test(k)) {
        handleGuess(k);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleGuess]);

  return (
    <div className="min-h-screen flex flex-col bg-light-background text-light-on-background">
      <Navbar mode="game" activeGame="hangman" />

      <main className="relative flex-1 flex items-center justify-center px-gutter-md md:px-page-margin py-section overflow-hidden">
        <FloatingArcadeBg variant="hangman" />

        <section className="relative z-10 arcade-stage-in w-full max-w-3xl bg-panel-hangman text-light-on-surface border-2 border-ink-border rounded-xl p-gutter-lg arcade-shadow flex flex-col gap-gutter-lg">
          <header className="flex flex-wrap items-center justify-between gap-gutter-md border-b-2 border-ink-border pb-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-secondary">CATEGORY: RETRO GAMING</span>
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
                Hangman
              </h1>
            </div>

            <div className="flex items-center gap-gutter-sm">
              <span className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs bg-light-surface border-2 border-ink-border rounded-full font-label text-label-md tabular-nums arcade-shadow-sm">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  favorite
                </span>
                <span>
                  {lives}/{MAX_FALSE_TRIES} LIVES
                </span>
              </span>
              <button
                type="button"
                onClick={startNewGame}
                disabled={startHangmanMutation.isPending}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs bg-light-secondary text-light-on-secondary border-2 border-ink-border rounded-full font-label text-label-md arcade-shadow-sm arcade-press transition-transform duration-state-change ease-state-change cursor-pointer disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  refresh
                </span>
                <span>{startHangmanMutation.isPending ? 'Loading...' : 'New Phrase'}</span>
              </button>
            </div>
          </header>

          {errorMsg && (
            <div className="bg-light-error-container text-light-on-error-container border-2 border-ink-border rounded-lg px-gutter-md py-gutter-sm font-label text-label-sm">
              {errorMsg}
            </div>
          )}

          {/* Gallows + Phrase Progress */}
          <div className="bg-light-surface border-2 border-ink-border rounded-lg p-gutter-lg grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-center">
            <div className="md:col-span-4 flex items-center justify-center bg-light-surface-container border-2 border-ink-border rounded-md p-gutter-md">
              <svg
                viewBox="0 0 120 120"
                className="w-28 h-28 text-light-on-surface"
                fill="none"
                stroke="currentColor"
                strokeWidth={4}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="16" y1="108" x2="72" y2="108" />
                <line x1="34" y1="108" x2="34" y2="16" />
                <line x1="34" y1="16" x2="82" y2="16" />
                <line x1="82" y1="16" x2="82" y2="30" />
                {misses >= 1 && <circle cx="82" cy="42" r="12" />}
                {misses >= 2 && <line x1="82" y1="54" x2="82" y2="80" />}
                {misses >= 3 && <line x1="82" y1="62" x2="68" y2="72" />}
                {misses >= 4 && <line x1="82" y1="62" x2="96" y2="72" />}
                {misses >= 5 && <line x1="82" y1="80" x2="70" y2="98" />}
                {misses >= 6 && <line x1="82" y1="80" x2="94" y2="98" />}
                {misses >= 7 && <circle cx="78" cy="40" r="1.5" fill="currentColor" />}
                {misses >= 8 && <circle cx="86" cy="40" r="1.5" fill="currentColor" />}
              </svg>
            </div>

            <div className="md:col-span-8 flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center gap-gutter-sm font-label text-headline-md tracking-widest">
                {(secret ? secret.split('') : Array(5).fill('')).map((ch, idx) => {
                  const isCorrect = Boolean(revealedLetters[idx]);
                  const revealed = isCorrect || gameOver;
                  const slotClass = isCorrect
                    ? 'w-11 h-14 inline-flex items-center justify-center bg-success text-on-success border-2 border-ink-border rounded-md'
                    : gameOver
                      ? 'w-11 h-14 inline-flex items-center justify-center bg-warning text-on-warning border-2 border-ink-border rounded-md'
                      : 'w-11 h-14 inline-flex items-center justify-center bg-light-surface-container border-2 border-ink-border rounded-md';

                  return (
                    <span key={idx} className={slotClass}>
                      {revealed ? ch || '_' : '_'}
                    </span>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-gutter-xs">
                <span className="font-label text-label-sm text-light-on-surface-variant">USED:</span>
                {Object.entries(states).map(([ch, state]) => (
                  <span
                    key={ch}
                    className={
                      state === 'correct'
                        ? 'px-gutter-sm py-gutter-xs bg-success text-on-success border border-ink-border rounded-sm font-label text-label-md'
                        : 'px-gutter-sm py-gutter-xs bg-light-inverse-surface text-light-inverse-on-surface border border-ink-border rounded-sm font-label text-label-md'
                    }
                  >
                    {ch}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <QwertyKeyboard
            keyStates={states}
            onKeyPress={handleGuess}
            includeActions={false}
            size="full"
            ariaLabel="Hangman on-screen keyboard"
          />

          {completeBanner && (
            <div className="bg-light-surface border-2 border-ink-border rounded-lg p-gutter-md arcade-shadow-sm flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-title-lg text-light-on-surface">{completeBanner.title}</span>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {completeBanner.subtitle}
                </span>
              </div>
              <Link
                to="/memory-match"
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs bg-light-tertiary text-light-on-tertiary border-2 border-ink-border rounded-full font-label text-label-md arcade-shadow-sm arcade-press transition-transform duration-state-change ease-state-change"
              >
                <span>Next: Memory Match</span>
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
