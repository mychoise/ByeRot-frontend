export type KeyState = 'correct' | 'present' | 'absent';

const QWERTY_ROWS_WITH_ACTIONS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'DEL'],
];

const QWERTY_ROWS_LETTERS_ONLY = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

interface QwertyKeyboardProps {
  keyStates: Record<string, KeyState | undefined>;
  onKeyPress: (key: string) => void;
  includeActions?: boolean;
  size?: 'compact' | 'full';
  ariaLabel?: string;
}

export function QwertyKeyboard({
  keyStates,
  onKeyPress,
  includeActions = false,
  size = 'full',
  ariaLabel = 'On-screen keyboard',
}: QwertyKeyboardProps) {
  const rows = includeActions ? QWERTY_ROWS_WITH_ACTIONS : QWERTY_ROWS_LETTERS_ONLY;

  const getKeyClass = (state: KeyState | undefined, isWide: boolean) => {
    let base: string;
    if (size === 'compact') {
      base = isWide
        ? 'px-gutter-sm h-9 border-2 border-ink-border rounded-sm font-label text-label-sm arcade-shadow-sm arcade-press transition-transform duration-state-change ease-state-change cursor-pointer'
        : 'flex-1 max-w-10 h-9 border-2 border-ink-border rounded-sm font-label text-label-md arcade-shadow-sm arcade-press transition-transform duration-state-change ease-state-change cursor-pointer';
    } else {
      base = isWide
        ? 'px-gutter-md h-11 border-2 border-ink-border rounded-md font-label text-label-sm arcade-shadow-sm arcade-press transition-transform duration-state-change ease-state-change cursor-pointer'
        : 'flex-1 h-11 border-2 border-ink-border rounded-md font-label text-label-lg arcade-shadow-sm arcade-press transition-transform duration-state-change ease-state-change cursor-pointer';
    }

    if (state === 'correct') return `${base} bg-success text-on-success`;
    if (state === 'present') return `${base} bg-warning text-on-warning`;
    if (state === 'absent') return `${base} bg-light-inverse-surface text-light-inverse-on-surface`;
    return `${base} bg-light-surface text-light-on-surface`;
  };

  return (
    <div
      aria-label={ariaLabel}
      className={
        size === 'compact'
          ? 'flex flex-col gap-gutter-xs'
          : includeActions
            ? 'flex flex-col gap-gutter-xs w-full max-w-lg mx-auto'
            : 'flex flex-col gap-gutter-xs w-full max-w-xl mx-auto'
      }
    >
      {rows.map((row, rowIdx) => (
        <div
          key={rowIdx}
          className={`flex items-center justify-center ${size === 'compact' ? 'gap-gutter-xs' : 'gap-gutter-sm'}`}
        >
          {row.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => onKeyPress(key)}
              className={getKeyClass(keyStates[key], key.length > 1)}
            >
              {key}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
