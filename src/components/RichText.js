import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Fragment } from 'react';
import { bidi } from './Bidi';
const TOKEN_RE = /(https?:\/\/[^\s<>()]+[^\s<>().,;:!?"'״׳])|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g;
export function linkify(line, keyBase) {
    const out = [];
    let last = 0;
    for (const m of line.matchAll(TOKEN_RE)) {
        const idx = m.index ?? 0;
        if (idx > last)
            out.push(...bidi(line.slice(last, idx), `${keyBase}-t${last}`));
        const [text, url, email] = m;
        out.push(url ? (_jsx("a", { href: url, dir: "ltr", className: "ltr-inline", rel: "noopener noreferrer", target: "_blank", children: url }, `${keyBase}-${idx}`)) : (_jsx("a", { href: `mailto:${email}`, dir: "ltr", className: "ltr-inline", children: email }, `${keyBase}-${idx}`)));
        last = idx + text.length;
    }
    if (last < line.length)
        out.push(...bidi(line.slice(last), `${keyBase}-t${last}`));
    return out;
}
/** טקסט פשוט: פסקאות מופרדות בשורה ריקה, ירידת שורה בודדת נשמרת, קישורים לחיצים. */
export function RichText({ text, className }) {
    if (!text?.trim())
        return null;
    const paragraphs = text.trim().split(/\n\s*\n/);
    return (_jsx("div", { className: `prose ${className ?? ''}`, children: paragraphs.map((p, i) => (_jsx("p", { dir: "auto", children: p.split('\n').map((line, j) => (_jsxs(Fragment, { children: [j > 0 && _jsx("br", {}), linkify(line, `${i}-${j}`)] }, j))) }, i))) }));
}
