import { useEffect, useRef, useState } from 'react';

const MEMORY_ICONS = [
  'rocket_launch',
  'sports_esports',
  'star',
  'bolt',
  'favorite',
  'diamond',
  'emoji_events',
  'catching_pokemon',
  'cruelty_free',
  'castle',
  'auto_awesome',
  'local_fire_department',
  'music_note',
  'extension',
  'palette',
];

const INITIAL_PRE_MATCHED = new Set([0, 4, 9, 14]);

interface MemoryTile {
  id: number;
  icon: string;
  matched: boolean;
  flipped: boolean;
}

function createInitialTiles(shuffled: boolean): MemoryTile[] {
  const icons = [...MEMORY_ICONS, ...MEMORY_ICONS];
  if (shuffled) {
    icons.sort(() => Math.random() - 0.5);
  }
  return icons.map((icon, index) => {
    const isMatched = !shuffled && INITIAL_PRE_MATCHED.has(index);
    return {
      id: index,
      icon,
      matched: isMatched,
      flipped: isMatched,
    };
  });
}

interface MemoryBoardProps {
  resetSignal?: number;
  onStatsChange?: (pairs: number, moves: number) => void;
}

export function MemoryBoard({ resetSignal = 0, onStatsChange }: MemoryBoardProps) {
  const [tiles, setTiles] = useState<MemoryTile[]>(() => createInitialTiles(false));
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [lockBoard, setLockBoard] = useState(false);
  const [moves, setMoves] = useState(6);
  const [matchedPairs, setMatchedPairs] = useState(2);
  const timeoutRef = useRef<number | null>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }
    setTiles(createInitialTiles(true));
    setFlippedIndices([]);
    setLockBoard(false);
    setMoves(0);
    setMatchedPairs(0);
    onStatsChange?.(0, 0);
  }, [resetSignal, onStatsChange]);

  const handleCardClick = (index: number) => {
    const tile = tiles[index];
    if (lockBoard || tile.matched || tile.flipped) return;

    const nextTiles = tiles.map((t, i) => (i === index ? { ...t, flipped: true } : t));
    const nextFlipped = [...flippedIndices, index];
    setTiles(nextTiles);
    setFlippedIndices(nextFlipped);

    if (nextFlipped.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const [firstIdx, secondIdx] = nextFlipped;
      const firstTile = nextTiles[firstIdx];
      const secondTile = nextTiles[secondIdx];

      if (firstTile.icon === secondTile.icon) {
        const matchedTiles = nextTiles.map((t, i) =>
          i === firstIdx || i === secondIdx ? { ...t, matched: true } : t,
        );
        const nextPairs = Math.min(15, matchedPairs + 1);
        setTiles(matchedTiles);
        setMatchedPairs(nextPairs);
        setFlippedIndices([]);
        onStatsChange?.(nextPairs, nextMoves);
      } else {
        onStatsChange?.(matchedPairs, nextMoves);
        setLockBoard(true);
        timeoutRef.current = window.setTimeout(() => {
          setTiles((prev) =>
            prev.map((t, i) =>
              i === firstIdx || i === secondIdx ? { ...t, flipped: false } : t,
            ),
          );
          setFlippedIndices([]);
          setLockBoard(false);
        }, 650);
      }
    }
  };

  const renderTile = (tile: MemoryTile, index: number) => {
    const num = String(index + 1).padStart(2, '0');
    const isFlipped = tile.flipped || tile.matched;

    return (
      <button
        key={`${resetSignal}-${tile.id}`}
        type="button"
        onClick={() => handleCardClick(index)}
        aria-label={tile.matched ? `Matched card ${num}: ${tile.icon}` : `Memory card ${num}`}
        className={`memory-card memory-card-rect w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-md ${
          isFlipped ? 'is-flipped' : 'cursor-pointer'
        }`}
      >
        <span className="memory-card-inner block">
          <span className="memory-card-face memory-card-back bg-warning border-2 border-ink-border rounded-md block" />
          <span
            className={`memory-card-face memory-card-front border-2 border-ink-border rounded-md flex items-center justify-center ${
              tile.matched ? 'bg-success text-on-success' : 'bg-panel-meme text-light-on-surface'
            }`}
          >
            <span
              className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-light-surface border-2 border-ink-border arcade-shadow-sm flex items-center justify-center ${
                tile.matched ? 'text-light-on-surface' : 'text-light-primary'
              }`}
            >
              <span className="material-symbols-outlined memory-icon" aria-hidden="true">
                {tile.icon}
              </span>
            </span>
          </span>
        </span>
      </button>
    );
  };

  const topTiles = tiles.slice(0, 3);
  const midTiles = tiles.slice(3, 27);
  const bottomTiles = tiles.slice(27, 30);

  return (
    <div
      id="memory-board"
      className="w-full max-w-lg mx-auto bg-light-surface/80 border-2 border-ink-border rounded-xl p-gutter-md md:p-gutter-lg arcade-shadow-sm flex flex-col gap-gutter-sm"
    >
      <div className="grid grid-cols-3 gap-gutter-sm w-full sm:w-3/4 mx-auto items-stretch">
        {topTiles.map((tile, i) => renderTile(tile, i))}
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-gutter-sm items-stretch">
        {midTiles.map((tile, i) => renderTile(tile, i + 3))}
      </div>
      <div className="grid grid-cols-3 gap-gutter-sm w-full sm:w-3/4 mx-auto items-stretch">
        {bottomTiles.map((tile, i) => renderTile(tile, i + 27))}
      </div>
    </div>
  );
}
