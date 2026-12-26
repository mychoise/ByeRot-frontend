import { useState } from 'react';
import { Link } from 'react-router';
import { QwertyKeyboard, type KeyState } from './QwertyKeyboard';

const HANGMAN_SECRET = 'ARCADE';

const INITIAL_STATES: Record<string, KeyState> = {
  A: 'correct',
  C: 'correct',
  E: 'correct',
  Z: 'absent',
  Q: 'absent',
};

export function HangmanPreviewCard() {
  const [states, setStates] = useState<Record<string, KeyState>>(INITIAL_STATES);
  const [lives, setLives] = useState(4);

  const misses = 6 - lives;

  const handleKeyPress = (key: string) => {
    if (states[key] || lives <= 0) return;

    if (HANGMAN_SECRET.includes(key)) {
      setStates((prev) => ({ ...prev, [key]: 'correct' }));
    } else {
      setStates((prev) => ({ ...prev, [key]: 'absent' }));
      setLives((prev) => Math.max(0, prev - 1));
    }
  };

  return (
    <article className="h-full bg-panel-hangman text-light-on-surface border-2 border-ink-border rounded-xl p-gutter-lg arcade-shadow flex flex-col justify-between gap-gutter-lg">
      <header className="flex items-start justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-light-secondary">CLASSIC PHRASE RESCUE</span>
          <h3 className="font-headline text-headline-md text-light-on-surface">Hangman</h3>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Solve the secret arcade phrase before six misses.
          </p>
        </div>
        <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-light-surface border-2 border-ink-border rounded-full font-label text-label-sm tabular-nums arcade-shadow-sm">
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            favorite
          </span>
          <span>{lives}/6 LIVES</span>
        </span>
      </header>

      {/* Hangman Gallows + Word Progress */}
      <div className="bg-light-surface border-2 border-ink-border rounded-lg p-gutter-md grid grid-cols-1 sm:grid-cols-12 gap-gutter-md items-center">
        <div className="sm:col-span-4 flex items-center justify-center bg-light-surface-container border-2 border-ink-border rounded-md p-gutter-sm">
          <svg
            viewBox="0 0 120 120"
            className="w-24 h-24 text-light-on-surface"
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
          </svg>
        </div>

        <div className="sm:col-span-8 flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-xs font-label text-title-lg tracking-widest">
            {HANGMAN_SECRET.split('').map((ch, idx) => {
              const revealed = states[ch] === 'correct';
              return (
                <span
                  key={idx}
                  className={
                    revealed
                      ? 'px-gutter-sm py-gutter-xs bg-success text-on-success border-2 border-ink-border rounded-sm'
                      : 'px-gutter-sm py-gutter-xs bg-light-surface-container border-2 border-ink-border rounded-sm'
                  }
                >
                  {revealed ? ch : '_'}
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
                    ? 'px-gutter-xs py-gutter-xs bg-success text-on-success border border-ink-border rounded-sm font-label text-label-sm'
                    : 'px-gutter-xs py-gutter-xs bg-light-inverse-surface text-light-inverse-on-surface border border-ink-border rounded-sm font-label text-label-sm'
                }
              >
                {ch}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Hangman On-Screen Keyboard */}
      <QwertyKeyboard
        keyStates={states}
        onKeyPress={handleKeyPress}
        includeActions={false}
        size="compact"
        ariaLabel="Hangman on-screen keyboard"
      />

      <footer className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm border-t-2 border-ink-border">
        <span className="font-label text-label-md text-light-on-surface">CATEGORY: RETRO GAMING</span>
        <Link
          to="/hangman"
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm bg-light-secondary text-light-on-secondary border-2 border-ink-border rounded-full font-label text-label-lg arcade-shadow arcade-press transition-transform duration-state-change ease-state-change"
        >
          <span>Play Hangman</span>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_forward
          </span>
        </Link>
      </footer>
    </article>
  );
}
