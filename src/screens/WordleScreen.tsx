import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useCompareWordleMutation, useStartWordleMutation } from '../api/queries';
import { FloatingArcadeBg } from '../components/FloatingArcadeBg';
import { Navbar } from '../components/Navbar';
import { QwertyKeyboard, type KeyState } from '../components/QwertyKeyboard';
import { useArcadeStore } from '../store/arcadeStore';

interface SubmittedGuess {
  word: string;
  states: KeyState[];
}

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
  const userId = useArcadeStore((state) => state.userId);
  const addXp = useArcadeStore((state) => state.addXp);

  const startWordleMutation = useStartWordleMutation();
  const compareWordleMutation = useCompareWordleMutation();

  const [targetWord, setTargetWord] = useState<string>('');
  const [guesses, setGuesses] = useState<SubmittedGuess[]>([]);
  const [currentGuess, setCurrentGuess] = useState('');
  const [keyStates, setKeyStates] = useState<Record<string, KeyState>>({});
  const [gameOver, setGameOver] = useState(false);
  const [status, setStatus] = useState('LOADING...');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [completeBanner, setCompleteBanner] = useState<{ title: string; subtitle: string } | null>(null);

  const startNewGame = useCallback(() => {
    setGuesses([]);
    setCurrentGuess('');
    setKeyStates({});
    setGameOver(false);
    setCompleteBanner(null);
    setErrorMsg(null);
    setStatus('STARTING...');

    startWordleMutation.mutate(userId, {
      onSuccess: (data) => {
        setTargetWord(data.word.toUpperCase());
        setStatus('GUESS 1 OF 6');
      },
      onError: () => {
        setErrorMsg('Could not connect to Wordle backend (localhost:3000).');
        setStatus('OFFLINE');
      },
    });
  }, [startWordleMutation, userId]);

  useEffect(() => {
    startWordleMutation.mutate(userId, {
      onSuccess: (data) => {
        setTargetWord(data.word.toUpperCase());
        setStatus('GUESS 1 OF 6');
      },
      onError: () => {
        setErrorMsg('Could not connect to Wordle backend (localhost:3000).');
        setStatus('OFFLINE');
      },
    });
    // Only run on mount or userId change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const submitGuess = useCallback(() => {
    if (gameOver || currentGuess.length !== 5 || compareWordleMutation.isPending) return;

    const guessWord = currentGuess.toUpperCase();
    setErrorMsg(null);

    compareWordleMutation.mutate(
      { userId, guessedWord: guessWord },
      {
        onSuccess: (data) => {
          if ('error' in data) {
            setErrorMsg(data.error);
            return;
          }

          if ('completed' in data) {
            const secret = data.word.toUpperCase();
            const rowStates: KeyState[] = guessWord.split('').map((ch, idx) => {
              if (ch === secret[idx]) return 'correct';
              if (secret.includes(ch)) return 'present';
              return 'absent';
            });

            const nextKeyStates = { ...keyStates };
            guessWord.split('').forEach((ch, idx) => {
              const st = rowStates[idx];
              if (st === 'correct') nextKeyStates[ch] = 'correct';
              else if (st === 'present' && nextKeyStates[ch] !== 'correct') nextKeyStates[ch] = 'present';
              else if (!nextKeyStates[ch]) nextKeyStates[ch] = 'absent';
            });

            const nextGuesses = [...guesses, { word: guessWord, states: rowStates }];
            setGuesses(nextGuesses);
            setKeyStates(nextKeyStates);
            setCurrentGuess('');
            setGameOver(true);

            if (data.completed) {
              setStatus(`SOLVED IN ${nextGuesses.length}!`);
              addXp(150);
              setCompleteBanner({
                title: `Solved "${secret}" in ${nextGuesses.length}!`,
                subtitle: '+150 XP added to your ArcadePop profile.',
              });
            } else {
              setStatus(`WORD WAS ${secret}`);
              setCompleteBanner({
                title: `Out of guesses — Word was ${secret}`,
                subtitle: 'Try a New Word or jump into Hangman next.',
              });
            }
            return;
          }

          // Progress response: { correct, present, wrong }
          const nextKeyStates = { ...keyStates };
          const rowStates: KeyState[] = guessWord.split('').map((ch, idx) => {
            if (targetWord && ch === targetWord[idx]) {
              nextKeyStates[ch] = 'correct';
              return 'correct';
            }
            if (data.present.includes(ch) || data.correct.includes(ch)) {
              if (nextKeyStates[ch] !== 'correct') nextKeyStates[ch] = 'present';
              return 'present';
            }
            if (!nextKeyStates[ch]) nextKeyStates[ch] = 'absent';
            return 'absent';
          });

          const nextGuesses = [...guesses, { word: guessWord, states: rowStates }];
          setGuesses(nextGuesses);
          setKeyStates(nextKeyStates);
          setCurrentGuess('');

          if (nextGuesses.length >= 6) {
            setStatus(`WORD WAS ${targetWord || '???'}`);
            setGameOver(true);
            setCompleteBanner({
              title: `Out of guesses — Word was ${targetWord}`,
              subtitle: 'Try a New Word or jump into Hangman next.',
            });
          } else {
            setStatus(`GUESS ${nextGuesses.length + 1} OF 6`);
          }
        },
        onError: () => {
          setErrorMsg('Failed to evaluate guess. Check backend connection.');
        },
      },
    );
  }, [addXp, compareWordleMutation, currentGuess, gameOver, guesses, keyStates, targetWord, userId]);

  const handleKeyInput = useCallback(
    (key: string) => {
      if (gameOver || startWordleMutation.isPending) return;
      if (key === 'DEL' || key === 'BACKSPACE') {
        setCurrentGuess((prev) => prev.slice(0, -1));
      } else if (key === 'ENTER') {
        submitGuess();
      } else if (/^[A-Z]$/.test(key) && currentGuess.length < 5) {
        setCurrentGuess((prev) => prev + key);
      }
    },
    [currentGuess.length, gameOver, startWordleMutation.isPending, submitGuess],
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
                onClick={startNewGame}
                disabled={startWordleMutation.isPending}
                className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary border-2 border-ink-border rounded-full font-label text-label-md arcade-shadow-sm arcade-press transition-transform duration-state-change ease-state-change cursor-pointer disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  refresh
                </span>
                <span>{startWordleMutation.isPending ? 'Loading...' : 'New Word'}</span>
              </button>
            </div>
          </header>

          {errorMsg && (
            <div className="bg-light-error-container text-light-on-error-container border-2 border-ink-border rounded-lg px-gutter-md py-gutter-sm font-label text-label-sm">
              {errorMsg}
            </div>
          )}

          {/* Full 6x5 Wordle Grid */}
          <div className="bg-light-surface border-2 border-ink-border rounded-lg p-gutter-md flex flex-col gap-gutter-sm max-w-md w-full mx-auto">
            {Array.from({ length: 6 }).map((_, r) => {
              const submitted = guesses[r];
              const word = submitted ? submitted.word : r === guesses.length ? currentGuess : '';

              return (
                <div key={r} className="grid grid-cols-5 gap-gutter-md">
                  {Array.from({ length: 5 }).map((__, c) => {
                    const ch = word[c] || '';
                    const state = submitted ? submitted.states[c] : 'empty';
                    return (
                      <div key={c} className={tileClassForState(state)}>
                        {ch || (r === guesses.length && !gameOver ? '_' : '')}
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
