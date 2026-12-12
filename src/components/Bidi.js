import { Fragment as _Fragment, jsx as _jsx } from "react/jsx-runtime";
// רצף "לטיני": מסעים, משבצות ושמות באנגלית. רצפים המופרדים ברווח בלבד (כמו "1.d4 f5 2.Bg5")
// נשמרים יחד; פסיק או מילה עברית מפרידים ביניהם, כך שרשימות כמו "c3, d4" נקראות בסדר הנכון.
const RUN = /[A-Za-z0-9][A-Za-z0-9.+#=!?×/'’-]*[A-Za-z0-9+#!?]|[A-Za-z]/g;
const JOIN = /^[A-Za-z0-9.+#=!?×/'’ -]*$/;
/** מבודד מקטעי טקסט לטיני בתוך טקסט עברי */
export function bidi(text, key = 'b') {
    const out = [];
    let last = 0;
    let runStart = -1;
    let runEnd = -1;
    const flush = () => {
        if (runStart < 0)
            return;
        out.push(_jsx("bdi", { dir: "ltr", children: text.slice(runStart, runEnd) }, `${key}-${runStart}`));
        last = runEnd;
        runStart = -1;
    };
    for (const m of text.matchAll(RUN)) {
        const s = m.index ?? 0;
        const e = s + m[0].length;
        if (runStart >= 0 && /^ +$/.test(text.slice(runEnd, s)) && JOIN.test(m[0])) {
            runEnd = e; // המשך של אותו רצף (מופרד ברווחים בלבד)
            continue;
        }
        flush();
        if (s > last)
            out.push(text.slice(last, s));
        runStart = s;
        runEnd = e;
    }
    flush();
    if (last < text.length)
        out.push(text.slice(last));
    return out;
}
export function Bidi({ text }) {
    return _jsx(_Fragment, { children: text ? bidi(text) : null });
}
