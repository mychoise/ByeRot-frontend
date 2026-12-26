import { useState } from 'react';
import { Link } from 'react-router';
import { QwertyKeyboard, type KeyState } from './QwertyKeyboard';

const WORDLE_SECRET = 'POKER';

const INITIAL_ROWS: Array<{ letter: string; state: KeyState }[]> = [
  [
    { letter: 'S', state: 'absent' },
    { letter: 'P', state: 'present' },
    { letter: 'A', state: 'absent' },
    { letter: 'R', state: 'correct' },
    { letter: 'K', state: 'absent' },
  ],
  [
    { letter: 'L', state: 'absent' },
    { letter: 'O', state: 'correct' },
    { letter: 'V', state: 'absent' },
    { letter: 'E', state: 'correct' },
    { letter: 'R', state: 'correct' },
  ],
];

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

function tileClass(state?: KeyState) {
  if (state === 'correct') {
    return 'h-11 flex items-center justify-center bg-success text-on-success border-2 border-ink-border rounded-md font-label text-title-lg';
  }
  if (state === 'present') {
    return 'h-11 flex items-center justify-center bg-warning text-on-warning border-2 border-ink-border rounded-md font-label text-title-lg';
  }
  if (state === 'absent') {
    return 'h-11 flex items-center justify-center bg-light-inverse-surface text-light-inverse-on-surface border-2 border-ink-border rounded-md font-label text-title-lg';
  }
  return 'h-11 flex items-center justify-center bg-light-surface border-2 border-ink-border rounded-md font-label text-title-lg text-light-primary';
}

export function WordlePreviewCard() {
  const [guess, setGuess] = useState('');
  const [submittedRow, setSubmittedRow] = useState<{ letter: string; state: KeyState }[] | null>(null);
  const [keyStates, setKeyStates] = useState<Record<string, KeyState>>(INITIAL_KEY_STATES);
  const [status, setStatus] = useState('GUESS 3 OF 6');

  const handleKeyPress = (key: string) => {
    if (submittedRow) return;

    if (key === 'DEL') {
      setGuess((prev) => prev.slice(0, -1));
    } else if (key === 'ENTER') {
      if (guess.length === 5) {
        const nextKeyStates = { ...keyStates };
        const evaluated = guess.split('').map((ch, i) => {
          let state: KeyState = 'absent';
          if (ch === WORDLE_SECRET[i]) {
            state = 'correct';
            nextKeyStates[ch] = 'correct';
          } else if (WORDLE_SECRET.includes(ch)) {
            state = 'present';
            if (nextKeyStates[ch] !== 'correct') nextKeyStates[ch] = 'present';
          } else if (!nextKeyStates[ch]) {
            nextKeyStates[ch] = 'absent';
          }
          return { letter: ch, state };
        });

        setSubmittedRow(evaluated);
        setKeyStates(nextKeyStates);
        setStatus(guess === WORDLE_SECRET ? 'SOLVED IN 3!' : 'GUESS 4 OF 6');
      }
    } else if (guess.length < 5) {
      setGuess((prev) => prev + key);
    }
  };

  return (
    <article className="h-full bg-panel-wordle text-light-on-surface border-2 border-ink-border rounded-xl p-gutter-lg arcade-shadow flex flex-col justify-between gap-gutter-lg">
      <header className="flex items-start justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-primary">DAILY WORD PUZZLE</span>
          <h3 className="font-headline text-headline-md text-light-on-surface">Wordle</h3>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Crack today&apos;s 5-letter word in six guesses.
          </p>
        </div>
        <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-light-surface border-2 border-ink-border rounded-full font-label text-label-sm tabular-nums arcade-shadow-sm">
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            bolt
          </span>
          <span>STREAK 14</span>
        </span>
      </header>

      {/* Interactive-style Wordle Board Snapshot */}
      <div className="bg-light-surface border-2 border-ink-border rounded-lg p-gutter-md flex flex-col gap-gutter-sm">
        {INITIAL_ROWS.map((row, rowIdx) => (
          <div key={rowIdx} className="grid grid-cols-5 gap-gutter-sm">
            {row.map((cell, cellIdx) => (
              <div key={cellIdx} className={tileClass(cell.state)}>
                {cell.letter}
              </div>
            ))}
          </div>
        ))}
        <div className="grid grid-cols-5 gap-gutter-sm">
          {Array.from({ length: 5 }).map((_, i) => {
            if (submittedRow) {
              return (
                <div key={i} className={tileClass(submittedRow[i].state)}>
                  {submittedRow[i].letter}
                </div>
              );
            }
            return (
              <div key={i} className={tileClass()}>
                {guess[i] || '_'}
              </div>
            );
          })}
        </div>
      </div>

      {/* Wordle On-Screen Keyboard */}
      <QwertyKeyboard
        keyStates={keyStates}
        onKeyPress={handleKeyPress}
        includeActions
        size="compact"
        ariaLabel="Wordle on-screen keyboard"
      />

      <footer className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm border-t-2 border-ink-border">
        <span className="font-label text-label-md tabular-nums text-light-on-surface">{status}</span>
        <Link
          to="/wordle"
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-primary text-light-on-primary border-2 border-ink-border rounded-full font-label text-label-lg arcade-shadow arcade-press transition-transform duration-state-change ease-state-change"
        >
          <span>Play Wordle</span>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_forward
          </span>
        </Link>
      </footer>
    </article>
  );
}
