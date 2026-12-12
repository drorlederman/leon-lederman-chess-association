import type { ReactNode } from 'react';

// רצף "לטיני": מסעים, משבצות ושמות באנגלית. רצפים המופרדים ברווח בלבד (כמו "1.d4 f5 2.Bg5")
// נשמרים יחד; פסיק או מילה עברית מפרידים ביניהם, כך שרשימות כמו "c3, d4" נקראות בסדר הנכון.
const RUN = /[A-Za-z0-9][A-Za-z0-9.+#=!?×/'’-]*[A-Za-z0-9+#!?]|[A-Za-z]/g;
const JOIN = /^[A-Za-z0-9.+#=!?×/'’ -]*$/;

/** מבודד מקטעי טקסט לטיני בתוך טקסט עברי */
export function bidi(text: string, key = 'b'): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let runStart = -1;
  let runEnd = -1;
  const flush = () => {
    if (runStart < 0) return;
    out.push(
      <bdi key={`${key}-${runStart}`} dir="ltr">
        {text.slice(runStart, runEnd)}
      </bdi>,
    );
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
    if (s > last) out.push(text.slice(last, s));
    runStart = s;
    runEnd = e;
  }
  flush();
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Bidi({ text }: { text?: string }) {
  return <>{text ? bidi(text) : null}</>;
}
