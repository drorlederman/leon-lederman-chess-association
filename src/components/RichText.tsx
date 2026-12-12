import { Fragment, type ReactNode } from 'react';
import { bidi } from './Bidi';

const TOKEN_RE = /(https?:\/\/[^\s<>()]+[^\s<>().,;:!?"'״׳])|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g;

export function linkify(line: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of line.matchAll(TOKEN_RE)) {
    const idx = m.index ?? 0;
    if (idx > last) out.push(...bidi(line.slice(last, idx), `${keyBase}-t${last}`));
    const [text, url, email] = m;
    out.push(
      url ? (
        <a key={`${keyBase}-${idx}`} href={url} dir="ltr" className="ltr-inline" rel="noopener noreferrer" target="_blank">
          {url}
        </a>
      ) : (
        <a key={`${keyBase}-${idx}`} href={`mailto:${email}`} dir="ltr" className="ltr-inline">
          {email}
        </a>
      ),
    );
    last = idx + text.length;
  }
  if (last < line.length) out.push(...bidi(line.slice(last), `${keyBase}-t${last}`));
  return out;
}

/** טקסט פשוט: פסקאות מופרדות בשורה ריקה, ירידת שורה בודדת נשמרת, קישורים לחיצים. */
export function RichText({ text, className }: { text?: string; className?: string }) {
  if (!text?.trim()) return null;
  const paragraphs = text.trim().split(/\n\s*\n/);
  return (
    <div className={`prose ${className ?? ''}`}>
      {paragraphs.map((p, i) => (
        <p key={i} dir="auto">
          {p.split('\n').map((line, j) => (
            <Fragment key={j}>
              {j > 0 && <br />}
              {linkify(line, `${i}-${j}`)}
            </Fragment>
          ))}
        </p>
      ))}
    </div>
  );
}
