import { useMemo } from 'react';
import type { FieldDef } from '../../lib/schemas';
import { parseLine, pgnDateToIso } from '../../lib/chess';

type Data = Record<string, unknown>;

interface Props {
  f: FieldDef;
  value: unknown;
  onChange: (v: unknown) => void;
  form: Data;
  setMany: (patch: Data) => void;
  todo: boolean;
}

/** פרטי משחק מתוך כותרות ה-PGN */
export function fieldsFromPgn(pgn: string): Data {
  const { headers: h } = parseLine(pgn);
  const out: Data = {};
  if (h.White) out.white = h.White;
  if (h.Black) out.black = h.Black;
  if (h.Result) out.result = h.Result;
  if (h.Event) out.event = h.Event;
  if (h.Site) out.site = h.Site;
  const date = pgnDateToIso(h.Date);
  if (date) out.date = date;
  if (h.Round) out.round = h.Round;
  if (h.ECO) out.eco = h.ECO;
  if (h.Opening) out.opening = [h.Opening, h.Variation].filter(Boolean).join(', ');
  if (h.White || h.Black) {
    const surname = (n?: string) => (n ? n.split(',')[0].trim() : '?');
    out.title = `${surname(h.White)} – ${surname(h.Black)}${h.Event ? `, ${h.Event}` : ''}${date ? ` ${date.slice(0, 4)}` : ''}`;
  }
  if (/lederman/i.test(h.Black || '') && !/lederman/i.test(h.White || '')) out.orientation = 'black';
  return out;
}

export function ChessField({ f, value, onChange, form, setMany, todo }: Props) {
  const id = `f-${f.name}`;
  const text = (value as string) ?? '';
  const parsed = useMemo(() => (f.type === 'movenotes' ? null : parseLine(text)), [f.type, text]);

  if (f.type === 'movenotes') {
    const line = parseLine((form.moves as string) || '');
    const notes = Array.isArray(value) ? (value as string[]) : [];
    if (!line.plies.length) {
      return (
        <fieldset className="field image-field">
          <legend>{f.label}</legend>
          <p className="hint">הזינו קודם את המסעים, ואז יופיע כאן שדה הסבר לכל מסע.</p>
        </fieldset>
      );
    }
    return (
      <fieldset className="field image-field movenotes">
        <legend>
          {f.label}
          {todo && <span className="badge badge-todo">להשלמה</span>}
        </legend>
        {line.plies.map((p, i) => (
          <div key={i} className="movenote-row">
            <label htmlFor={`${id}-${i}`} dir="ltr" className="movenote-label">
              {p.moveNo}
              {p.color === 'w' ? '.' : '...'} {p.san}
            </label>
            <textarea
              id={`${id}-${i}`}
              rows={2}
              dir="auto"
              value={notes[i] ?? ''}
              onChange={(e) => {
                const next = [...notes];
                while (next.length < line.plies.length) next.push('');
                next[i] = e.target.value;
                onChange(next.slice(0, line.plies.length));
              }}
            />
          </div>
        ))}
      </fieldset>
    );
  }

  return (
    <div className="field">
      <label htmlFor={id}>
        {f.label}
        {f.required && <span className="req"> (חובה)</span>}
      </label>
      <textarea
        id={id}
        dir="ltr"
        rows={f.type === 'pgn' ? 12 : 4}
        className="mono"
        value={text}
        aria-describedby={`${id}-status ${id}-hint`}
        aria-invalid={!!parsed?.error || undefined}
        onChange={(e) => onChange(e.target.value)}
      />
      <p id={`${id}-status`} className={parsed?.error ? 'error-note' : 'hint'} role="status">
        {!text.trim()
          ? ''
          : parsed?.error
            ? `שגיאה: ${parsed.error}`
            : `✓ ${parsed!.plies.length} חצאי מסעים חוקיים`}
      </p>
      {f.help && (
        <p id={`${id}-hint`} className="hint">
          {f.help}
        </p>
      )}
      {f.type === 'pgn' && text.trim() && !parsed?.error && (
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMany(fieldsFromPgn(text))}>
          מילוי הפרטים מתוך ה-PGN
        </button>
      )}
    </div>
  );
}
