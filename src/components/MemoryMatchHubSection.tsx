import { useCallback, useRef, useState } from 'react';
import { Link } from 'react-router';
import { MemoryBoard } from './MemoryBoard';

export function MemoryMatchHubSection() {
  const [pairs, setPairs] = useState(2);
  const [moves, setMoves] = useState(6);
  const [resetSignal, setResetSignal] = useState(0);
  const [lobbyStarted, setLobbyStarted] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);

  const handleStatsChange = useCallback((nextPairs: number, nextMoves: number) => {
    setPairs(nextPairs);
    setMoves(nextMoves);
  }, []);

  const handleStartLobby = () => {
    setLobbyStarted(true);
    boardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <section
      id="memory-grid"
      className="bg-panel-memory text-light-on-surface border-2 border-ink-border rounded-xl p-gutter-lg md:p-gutter-xl arcade-shadow flex flex-col gap-gutter-lg"
    >
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md border-b-2 border-ink-border pb-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="font-label text-label-sm bg-light-surface border-2 border-ink-border rounded-full px-gutter-sm py-gutter-xs arcade-shadow-sm">
              30 ITEMS • 3–4–3 LAYOUT
            </span>
            <span className="font-label text-label-sm text-light-tertiary">15 MATCHING PAIRS</span>
          </div>
          <h3 className="font-headline text-headline-md text-light-on-surface">Memory Match Arena</h3>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Flip cards across the 30-tile board to uncover all 15 matching arcade icons.
          </p>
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
            onClick={() => {
              setResetSignal((n) => n + 1);
              setPairs(0);
              setMoves(0);
            }}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs bg-light-surface text-light-on-surface border-2 border-ink-border rounded-full font-label text-label-md arcade-shadow-sm arcade-press transition-transform duration-state-change ease-state-change cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              shuffle
            </span>
            <span>Shuffle Board</span>
          </button>
          <Link
            to="/memory-match"
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs bg-light-tertiary text-light-on-tertiary border-2 border-ink-border rounded-full font-label text-label-md arcade-shadow-sm arcade-press transition-transform duration-state-change ease-state-change"
          >
            <span>Play Memory Match</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </Link>
        </div>
      </header>

      {/* Pre-Game Waiting Area / Lobby */}
      <div className="bg-light-surface border-2 border-ink-border rounded-lg p-gutter-md md:p-gutter-lg arcade-shadow-sm flex flex-col gap-gutter-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md border-b-2 border-ink-border pb-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span
              className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs border-2 border-ink-border rounded-full font-label text-label-sm arcade-shadow-sm ${
                lobbyStarted ? 'bg-success text-on-success' : 'bg-warning text-on-warning'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                hourglass_top
              </span>
              <span>{lobbyStarted ? 'MATCH LIVE' : 'PRE-GAME LOBBY'}</span>
            </span>
            <span className="font-label text-label-md text-light-on-surface">ROOM #MEM-30</span>
            <span className="font-label text-label-sm tabular-nums text-light-on-surface-variant">
              {lobbyStarted ? 'STARTED!' : 'STARTS IN 00:08'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              {lobbyStarted ? '4 OF 4 PLAYERS READY' : '3 OF 4 PLAYERS READY'}
            </span>
            <button
              type="button"
              onClick={handleStartLobby}
              className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary border-2 border-ink-border rounded-full font-label text-label-md arcade-shadow-sm arcade-press transition-transform duration-state-change ease-state-change cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                play_arrow
              </span>
              <span>Start Match Now</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-xs px-gutter-md py-gutter-sm bg-panel-memory border-2 border-ink-border rounded-md">
            <span className="font-label text-label-md text-light-on-surface">@YOU</span>
            <span className="px-gutter-xs py-gutter-xs bg-success text-on-success border border-ink-border rounded-full font-label text-label-sm">
              READY
            </span>
          </div>
          <div className="flex items-center justify-between gap-gutter-xs px-gutter-md py-gutter-sm bg-panel-wordle border-2 border-ink-border rounded-md">
            <span className="font-label text-label-md text-light-on-surface">@PIXELPANDA</span>
            <span className="px-gutter-xs py-gutter-xs bg-success text-on-success border border-ink-border rounded-full font-label text-label-sm">
              READY
            </span>
          </div>
          <div className="flex items-center justify-between gap-gutter-xs px-gutter-md py-gutter-sm bg-panel-meme border-2 border-ink-border rounded-md">
            <span className="font-label text-label-md text-light-on-surface">@SHIBAKING</span>
            <span className="px-gutter-xs py-gutter-xs bg-success text-on-success border border-ink-border rounded-full font-label text-label-sm">
              READY
            </span>
          </div>
          <div
            className={`flex items-center justify-between gap-gutter-xs px-gutter-md py-gutter-sm border-2 border-ink-border rounded-md ${
              lobbyStarted ? 'bg-panel-hangman' : 'bg-light-surface-container border-dashed'
            }`}
          >
            <span
              className={`font-label text-label-md ${
                lobbyStarted ? 'text-light-on-surface' : 'text-light-on-surface-variant'
              }`}
            >
              {lobbyStarted ? '@GUEST4' : 'SLOT #04'}
            </span>
            <span
              className={`px-gutter-xs py-gutter-xs border border-ink-border rounded-full font-label text-label-sm ${
                lobbyStarted ? 'bg-success text-on-success' : 'bg-light-surface text-light-on-surface-variant'
              }`}
            >
              {lobbyStarted ? 'READY' : 'WAITING'}
            </span>
          </div>
        </div>
      </div>

      <div ref={boardRef}>
        <MemoryBoard
          key={resetSignal}
          shuffledInitial={resetSignal > 0}
          onStatsChange={handleStatsChange}
        />
      </div>
    </section>
  );
}
