import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Chessboard } from 'react-chessboard';
import { Bidi } from '../Bidi';
const PIECE_HE = { K: 'מלך', Q: 'מלכה', R: 'צריח', B: 'רץ', N: 'פרש' };
/** תיאור מסע בעברית לקוראי מסך */
function speak(p) {
    const side = p.color === 'w' ? 'לבן' : 'שחור';
    if (p.san.startsWith('O-O-O'))
        return `${p.moveNo}, ${side}: הצרחה ארוכה`;
    if (p.san.startsWith('O-O'))
        return `${p.moveNo}, ${side}: הצרחה קצרה`;
    const piece = PIECE_HE[p.san[0]] ?? 'רגלי';
    const capture = p.san.includes('x') ? ' מכה ב' : ' ל';
    const check = p.san.includes('#') ? ', מט' : p.san.includes('+') ? ', שח' : '';
    return `${p.moveNo}, ${side}: ${piece}${capture}-${p.to}${check}`;
}
export default function GameViewer({ plies, startFen, orientation = 'white', label, initialPly = 0, compact, emptyNote }) {
    const [idx, setIdx] = useState(initialPly); // מספר המסעים שבוצעו
    const [flip, setFlip] = useState(false);
    const listRef = useRef(null);
    const id = useId().replace(/:/g, '');
    useEffect(() => setIdx(initialPly), [plies, initialPly]);
    const go = useCallback((n) => setIdx(Math.max(0, Math.min(plies.length, n))), [plies.length]);
    const current = idx > 0 ? plies[idx - 1] : null;
    const fen = current ? current.fen : startFen;
    const boardOrientation = flip ? (orientation === 'white' ? 'black' : 'white') : orientation;
    const squareStyles = useMemo(() => current
        ? {
            [current.from]: { background: 'rgba(201, 162, 126, 0.55)' },
            [current.to]: { background: 'rgba(201, 162, 126, 0.75)' },
        }
        : {}, [current]);
    useEffect(() => {
        const el = listRef.current?.querySelector('[aria-current="step"]');
        el?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }, [idx]);
    function onKey(e) {
        // בממשק מימין לשמאל: חץ שמאלה = קדימה, חץ ימינה = אחורה
        const map = {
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
    return (_jsxs("div", { className: `viewer${compact ? ' viewer-compact' : ''}`, onKeyDown: onKey, children: [_jsx("div", { className: "viewer-board", dir: "ltr", role: "img", "aria-label": `${label}. ${current ? speak(current) : 'עמדת הפתיחה'}`, children: _jsx(Chessboard, { options: {
                        id: `board-${id}`,
                        position: fen,
                        boardOrientation,
                        allowDragging: false,
                        showNotation: true,
                        animationDurationInMs: 200,
                        squareStyles,
                        darkSquareStyle: { backgroundColor: '#a07250' },
                        lightSquareStyle: { backgroundColor: '#efe2c8' },
                    } }) }), _jsxs("div", { className: "viewer-side", children: [_jsxs("div", { className: "viewer-controls", role: "group", "aria-label": "\u05E0\u05D9\u05D5\u05D5\u05D8 \u05D1\u05DE\u05E1\u05E2\u05D9\u05DD", children: [_jsx("button", { type: "button", className: "btn btn-ghost btn-sm", onClick: () => go(0), disabled: idx === 0, "aria-label": "\u05DC\u05E2\u05DE\u05D3\u05EA \u05D4\u05D4\u05EA\u05D7\u05DC\u05D4", children: "\u23EE" }), _jsx("button", { type: "button", className: "btn btn-ghost btn-sm", onClick: () => go(idx - 1), disabled: idx === 0, "aria-label": "\u05DE\u05E1\u05E2 \u05E7\u05D5\u05D3\u05DD", children: "\u25B6" }), _jsxs("button", { type: "button", className: "btn btn-primary btn-sm", onClick: () => go(idx + 1), disabled: idx === plies.length, children: [_jsx("span", { "aria-hidden": "true", children: "\u25C0" }), " \u05DE\u05E1\u05E2 \u05D4\u05D1\u05D0"] }), _jsx("button", { type: "button", className: "btn btn-ghost btn-sm", onClick: () => go(plies.length), disabled: idx === plies.length, "aria-label": "\u05DC\u05E2\u05DE\u05D3\u05D4 \u05D4\u05D0\u05D7\u05E8\u05D5\u05E0\u05D4", children: "\u23ED" }), _jsx("button", { type: "button", className: "btn btn-ghost btn-sm", onClick: () => setFlip((f) => !f), "aria-pressed": flip, children: "\u05D4\u05D9\u05E4\u05D5\u05DA \u05DC\u05D5\u05D7" })] }), _jsx("p", { className: "viewer-hint", children: "\u05D0\u05E4\u05E9\u05E8 \u05DC\u05E0\u05D5\u05D5\u05D8 \u05D2\u05DD \u05D1\u05D7\u05D9\u05E6\u05D9 \u05D4\u05DE\u05E7\u05DC\u05D3\u05EA (\u2190 \u05E7\u05D3\u05D9\u05DE\u05D4, \u2192 \u05D0\u05D7\u05D5\u05E8\u05D4)." }), _jsx("div", { className: "viewer-note", "aria-live": "polite", children: current ? (_jsxs(_Fragment, { children: [_jsxs("p", { className: "viewer-move", dir: "ltr", children: [current.moveNo, current.color === 'w' ? '.' : '...', " ", current.san] }), note ? (_jsx("p", { children: _jsx(Bidi, { text: note }) })) : emptyNote ? _jsx("p", { className: "muted", children: emptyNote }) : null] })) : (_jsx("p", { className: "muted", children: emptyNote ?? 'לחצו על "מסע הבא" כדי להתחיל.' })) }), _jsx("ol", { className: "viewer-moves", ref: listRef, dir: "ltr", "aria-label": "\u05E8\u05E9\u05D9\u05DE\u05EA \u05D4\u05DE\u05E1\u05E2\u05D9\u05DD", children: plies.map((p, i) => p.color === 'w' || i === 0 ? (_jsxs("li", { children: [_jsxs("span", { className: "move-no", children: [p.moveNo, p.color === 'w' ? '.' : '...'] }), _jsx(MoveBtn, { p: p, n: i + 1, idx: idx, go: go }), p.color === 'w' && plies[i + 1] && _jsx(MoveBtn, { p: plies[i + 1], n: i + 2, idx: idx, go: go })] }, i)) : null) })] })] }));
}
function MoveBtn({ p, n, idx, go }) {
    return (_jsx("button", { type: "button", className: `move-btn${p.note ? ' has-note' : ''}`, "aria-current": idx === n ? 'step' : undefined, "aria-label": speak(p), onClick: () => go(n), children: p.san }));
}
