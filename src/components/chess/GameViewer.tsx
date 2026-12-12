import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Chessboard } from 'react-chessboard';
import type { Ply } from '../../lib/chess';
import { Bidi } from '../Bidi';

interface Props {
  plies: Ply[];
  startFen: string;
  orientation?: 'white' | 'black';
  /** תיאור הלוח לקוראי מסך */
  label: string;
  /** מיקום התחלתי (מספר מסעים שבוצעו); ברירת מחדל: העמדה ההתחלתית */
  initialPly?: number;
  compact?: boolean;
  /** טקסט שמוצג כשאין הערה למסע הנוכחי */
  emptyNote?: string;
}

const PIECE_HE: Record<string, string> = { K: 'מלך', Q: 'מלכה', R: 'צריח', B: 'רץ', N: 'פרש' };

/** תיאור מסע בעברית לקוראי מסך */
function speak(p: Ply): string {
  const side = p.color === 'w' ? 'לבן' : 'שחור';
  if (p.san.startsWith('O-O-O')) return `${p.moveNo}, ${side}: הצרחה ארוכה`;
  if (p.san.startsWith('O-O')) return `${p.moveNo}, ${side}: הצרחה קצרה`;
  const piece = PIECE_HE[p.san[0]] ?? 'רגלי';
  const capture = p.san.includes('x') ? ' מכה ב' : ' ל';
  const check = p.san.includes('#') ? ', מט' : p.san.includes('+') ? ', שח' : '';
  return `${p.moveNo}, ${side}: ${piece}${capture}-${p.to}${check}`;
}

export default function GameViewer({ plies, startFen, orientation = 'white', label, initialPly = 0, compact, emptyNote }: Props) {
  const [idx, setIdx] = useState(initialPly); // מספר המסעים שבוצעו
  const [flip, setFlip] = useState(false);
  const listRef = useRef<HTMLOListElement>(null);
  const id = useId().replace(/:/g, '');

  useEffect(() => setIdx(initialPly), [plies, initialPly]);

  const go = useCallback((n: number) => setIdx(Math.max(0, Math.min(plies.length, n))), [plies.length]);
  const current = idx > 0 ? plies[idx - 1] : null;
  const fen = current ? current.fen : startFen;
  const boardOrientation = flip ? (orientation === 'white' ? 'black' : 'white') : orientation;

  const squareStyles = useMemo(
    () =>
      current
        ? {
            [current.from]: { background: 'rgba(201, 162, 126, 0.55)' },
            [current.to]: { background: 'rgba(201, 162, 126, 0.75)' },
          }
        : {},
    [current],
  );

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>('[aria-current="step"]');
    el?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [idx]);

  function onKey(e: KeyboardEvent) {
    // בממשק מימין לשמאל: חץ שמאלה = קדימה, חץ ימינה = אחורה
    const map: Record<string, () => void> = {
      ArrowLeft: () => go(idx + 1),
      ArrowRight: () => go(idx - 1),
      Home: () => go(0),
      End: () => go(plies.length),
    };
    const fn = map[e.key];
    if (fn) {
      e.preventDefault();
      fn();
    }
  }

  const note = current?.note;

  return (
    <div className={`viewer${compact ? ' viewer-compact' : ''}`} onKeyDown={onKey}>
      <div className="viewer-board" dir="ltr" role="img" aria-label={`${label}. ${current ? speak(current) : 'עמדת הפתיחה'}`}>
        <Chessboard
          options={{
            id: `board-${id}`,
            position: fen,
            boardOrientation,
            allowDragging: false,
            showNotation: true,
            animationDurationInMs: 200,
            squareStyles,
            darkSquareStyle: { backgroundColor: '#a07250' },
            lightSquareStyle: { backgroundColor: '#efe2c8' },
          }}
        />
      </div>

      <div className="viewer-side">
        <div className="viewer-controls" role="group" aria-label="ניווט במסעים">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => go(0)} disabled={idx === 0} aria-label="לעמדת ההתחלה">
            ⏮
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => go(idx - 1)} disabled={idx === 0} aria-label="מסע קודם">
            ▶
          </button>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => go(idx + 1)} disabled={idx === plies.length}>
            <span aria-hidden="true">◀</span> מסע הבא
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => go(plies.length)}
            disabled={idx === plies.length}
            aria-label="לעמדה האחרונה"
          >
            ⏭
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setFlip((f) => !f)} aria-pressed={flip}>
            היפוך לוח
          </button>
        </div>
        <p className="viewer-hint">אפשר לנווט גם בחיצי המקלדת (← קדימה, → אחורה).</p>

        <div className="viewer-note" aria-live="polite">
          {current ? (
            <>
              <p className="viewer-move" dir="ltr">
                {current.moveNo}
                {current.color === 'w' ? '.' : '...'} {current.san}
              </p>
              {note ? (
                <p>
                  <Bidi text={note} />
                </p>
              ) : emptyNote ? <p className="muted">{emptyNote}</p> : null}
            </>
          ) : (
            <p className="muted">{emptyNote ?? 'לחצו על "מסע הבא" כדי להתחיל.'}</p>
          )}
        </div>

        <ol className="viewer-moves" ref={listRef} dir="ltr" aria-label="רשימת המסעים">
          {plies.map((p, i) =>
            p.color === 'w' || i === 0 ? (
              <li key={i}>
                <span className="move-no">
                  {p.moveNo}
                  {p.color === 'w' ? '.' : '...'}
                </span>
                <MoveBtn p={p} n={i + 1} idx={idx} go={go} />
                {p.color === 'w' && plies[i + 1] && <MoveBtn p={plies[i + 1]} n={i + 2} idx={idx} go={go} />}
              </li>
            ) : null,
          )}
        </ol>
      </div>
    </div>
  );
}

function MoveBtn({ p, n, idx, go }: { p: Ply; n: number; idx: number; go: (n: number) => void }) {
  return (
    <button
      type="button"
      className={`move-btn${p.note ? ' has-note' : ''}`}
      aria-current={idx === n ? 'step' : undefined}
      aria-label={speak(p)}
      onClick={() => go(n)}
    >
      {p.san}
    </button>
  );
}
