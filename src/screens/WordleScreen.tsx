import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { FloatingArcadeBg } from '../components/FloatingArcadeBg';
import { Navbar } from '../components/Navbar';
import { QwertyKeyboard, type KeyState } from '../components/QwertyKeyboard';
import { useArcadeStore } from '../store/arcadeStore';

const WORD_POOL = ['POKER', 'PIXEL', 'QUEST', 'LEVEL', 'SCORE', 'BONUS'];

const INITIAL_KEY_STATES: Record<string, KeyState> = {
  O: 'correct',
  E: 'correct',
  R: 'correct',
  P: 'present',
  S: 'absent',
  A: 'absent',
  K: 'absent',
  L: 'absent',
  V: 'absent',
};

function tileClassForState(state: KeyState | 'empty') {
  if (state === 'correct') {
    return 'h-12 flex items-center justify-center bg-success text-on-success border-2 border-ink-border rounded-md font-label text-title-lg';
  }
  if (state === 'present') {
    return 'h-12 flex items-center justify-center bg-warning text-on-warning border-2 border-ink-border rounded-md font-label text-title-lg';
  }
  if (state === 'absent') {
    return 'h-12 flex items-center justify-center bg-light-inverse-surface text-light-inverse-on-surface border-2 border-ink-border rounded-md font-label text-title-lg';
  }
  return 'h-12 flex items-center justify-center bg-light-surface border-2 border-ink-border rounded-md font-label text-title-lg text-light-primary';
}

export function WordleScreen() {
  const addXp = useArcadeStore((state) => state.addXp);
  const [wordIndex, setWordIndex] = useState(0);
  const [guesses, setGuesses] = useState<string[]>(['SPARK', 'LOVER']);
  const [currentGuess, setCurrentGuess] = useState('');
  const [keyStates, setKeyStates] = useState<Record<string, KeyState>>(INITIAL_KEY_STATES);
  const [gameOver, setGameOver] = useState(false);
  const [status, setStatus] = useState('GUESS 3 OF 6');
  const [completeBanner, setCompleteBanner] = useState<{ title: string; subtitle: string } | null>(null);

  const wordleSecret = WORD_POOL[wordIndex];

  const submitGuess = useCallback(() => {
    if (gameOver || currentGuess.length !== 5) return;

    const nextGuesses = [...guesses, currentGuess];
    const nextKeyStates = { ...keyStates };

    for (let i = 0; i < 5; i += 1) {
      const ch = currentGuess[i];
      if (ch === wordleSecret[i]) {
        nextKeyStates[ch] = 'correct';
      } else if (wordleSecret.includes(ch)) {
        if (nextKeyStates[ch] !== 'correct') nextKeyStates[ch] = 'present';
      } else if (!nextKeyStates[ch]) {
        nextKeyStates[ch] = 'absent';
      }
    }

    setGuesses(nextGuesses);
    setKeyStates(nextKeyStates);
    setCurrentGuess('');

    if (currentGuess === wordleSecret) {
      setStatus(`SOLVED IN ${nextGuesses.length}!`);
      setGameOver(true);
      addXp(150);
      setCompleteBanner({
        title: `Solved "${wordleSecret}" in ${nextGuesses.length}!`,
        subtitle: '+150 XP added to your ArcadePop profile.',
      });
    } else if (nextGuesses.length >= 6) {
      setStatus(`WORD WAS ${wordleSecret}`);
      setGameOver(true);
      setCompleteBanner({
        title: `Out of guesses — Word was ${wordleSecret}`,
        subtitle: 'Try a New Word or jump into Hangman next.',
      });
    } else {
      setStatus(`GUESS ${nextGuesses.length + 1} OF 6`);
    }
  }, [addXp, currentGuess, gameOver, guesses, keyStates, wordleSecret]);

  const handleKeyInput = useCallback(
    (key: string) => {
      if (gameOver) return;
      if (key === 'DEL' || key === 'BACKSPACE') {
        setCurrentGuess((prev) => prev.slice(0, -1));
      } else if (key === 'ENTER') {
        submitGuess();
      } else if (/^[A-Z]$/.test(key) && currentGuess.length < 5) {
        setCurrentGuess((prev) => prev + key);
      }
    },
    [currentGuess.length, gameOver, submitGuess],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toUpperCase();
      if (k === 'BACKSPACE' || k === 'ENTER' || /^[A-Z]$/.test(k)) {
        handleKeyInput(k);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleKeyInput]);

  const handleReset = () => {
    setWordIndex((prev) => (prev + 1) % WORD_POOL.length);
    setGuesses([]);
    setCurrentGuess('');
    setKeyStates({});
    setGameOver(false);
    setStatus('GUESS 1 OF 6');
    setCompleteBanner(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-background text-light-on-background">
      <Navbar mode="game" activeGame="wordle" />

      <main className="relative flex-1 flex items-center justify-center px-gutter-md md:px-page-margin py-section overflow-hidden">
        <FloatingArcadeBg variant="wordle" />

        <section className="relative z-10 arcade-stage-in w-full max-w-2xl bg-panel-wordle text-light-on-surface border-2 border-ink-border rounded-xl p-gutter-lg arcade-shadow flex flex-col gap-gutter-lg">
          <header className="flex flex-wrap items-center justify-between gap-gutter-md border-b-2 border-ink-border pb-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-sm text-light-primary">DAILY 5-LETTER PUZZLE</span>
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
                Wordle
              </h1>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <span className="px-gutter-md py-gutter-xs bg-light-surface border-2 border-ink-border rounded-full font-label text-label-md tabular-nums arcade-shadow-sm">
                {status}
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary border-2 border-ink-border rounded-full font-label text-label-md arcade-shadow-sm arcade-press transition-transform duration-state-change ease-state-change cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  refresh
                </span>
                <span>New Word</span>
              </button>
            </div>
          </header>

          {/* Full 6x5 Wordle Grid */}
          <div className="bg-light-surface border-2 border-ink-border rounded-lg p-gutter-md flex flex-col gap-gutter-sm max-w-md w-full mx-auto">
            {Array.from({ length: 6 }).map((_, r) => {
              const word = guesses[r] || (r === guesses.length ? currentGuess : '');
              const isSubmitted = r < guesses.length;

              return (
                <div key={r} className="grid grid-cols-5 gap-gutter-md">
                  {Array.from({ length: 5 }).map((__, c) => {
                    const ch = word[c] || '';
                    let state: KeyState | 'empty' = 'empty';
                    if (isSubmitted) {
                      if (ch === wordleSecret[c]) state = 'correct';
                      else if (wordleSecret.includes(ch)) state = 'present';
                      else state = 'absent';
                    }
                    return (
                      <div key={c} className={tileClassForState(state)}>
                        {ch || (r === guesses.length ? '_' : '')}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>

          <QwertyKeyboard
            keyStates={keyStates}
            onKeyPress={handleKeyInput}
            includeActions
            size="full"
            ariaLabel="Wordle on-screen keyboard"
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
                to="/hangman"
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs bg-light-secondary text-light-on-secondary border-2 border-ink-border rounded-full font-label text-label-md arcade-shadow-sm arcade-press transition-transform duration-state-change ease-state-change"
              >
                <span>Next: Hangman</span>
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
