import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { newDocId, saveDoc } from '../../lib/admin';
import { parseLine, splitPgn } from '../../lib/chess';
import { fieldsFromPgn } from './ChessFields';

interface Item {
  pgn: string;
  data: Record<string, unknown>;
  plies: number;
  error?: string;
}

export default function GamesImport() {
  const [text, setText] = useState('');
  const [publish, setPublish] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ ok: number; failed: number } | null>(null);
  const [progress, setProgress] = useState(0);

  const items: Item[] = useMemo(
    () =>
      splitPgn(text).map((pgn) => {
        const r = parseLine(pgn);
        return { pgn, data: fieldsFromPgn(pgn), plies: r.plies.length, error: r.error };
      }),
    [text],
  );
  const valid = items.filter((i) => !i.error && i.plies > 0);

  async function onFile(file?: File) {
    if (!file) return;
    setText(await file.text());
    setDone(null);
  }

  async function run() {
    setBusy(true);
    setProgress(0);
    let ok = 0;
    let failed = 0;
    for (const it of valid) {
      try {
        const data = { title: 'משחק ללא כותרת', orientation: 'white', ...it.data, pgn: it.pgn, source: 'ייבוא PGN' };
        await saveDoc('games', newDocId('games'), data, publish ? 'published' : 'draft', null);
        ok++;
      } catch (e) {
        console.error(e);
        failed++;
      }
      setProgress(ok + failed);
    }
    setDone({ ok, failed });
    setBusy(false);
  }

  return (
    <div className="editor">
      <p className="crumbs">
        <Link to="/admin">ניהול</Link> › <Link to="/admin/games">המשחקים של לאון</Link>
      </p>
      <h1>ייבוא משחקים מקובץ PGN</h1>
      <p className="muted">אפשר לבחור קובץ ‎.pgn‎ עם משחק אחד או רבים, או להדביק את הטקסט. כל משחק יישמר כפריט נפרד.</p>

      <div className="editor-form">
        <div className="field">
          <label htmlFor="pgn-file">קובץ PGN</label>
          <input id="pgn-file" type="file" accept=".pgn,text/plain,application/x-chess-pgn" onChange={(e) => onFile(e.target.files?.[0])} />
        </div>
        <div className="field">
          <label htmlFor="pgn-text">או הדבקת PGN</label>
          <textarea id="pgn-text" dir="ltr" className="mono" rows={10} value={text} onChange={(e) => { setText(e.target.value); setDone(null); }} />
        </div>
        {items.length > 0 && (
          <>
            <p role="status">
              נמצאו {items.length} משחקים, מתוכם {valid.length} תקינים.
              {items.length - valid.length > 0 && ` ${items.length - valid.length} יידלגו בגלל שגיאה.`}
            </p>
            <ul className="import-preview">
              {items.slice(0, 50).map((it, i) => (
                <li key={i} className={it.error ? 'error-note' : undefined}>
                  <bdi>{(it.data.title as string) || `משחק ${i + 1}`}</bdi> — {it.error ? `שגיאה: ${it.error}` : `${it.plies} חצאי מסעים`}
                </li>
              ))}
              {items.length > 50 && <li className="muted">ועוד {items.length - 50}…</li>}
            </ul>
            <div className="field field-check">
              <input id="pub" type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} />
              <label htmlFor="pub">לפרסם מיד (אחרת יישמרו כטיוטות)</label>
            </div>
            <div className="row-actions">
              <button type="button" className="btn btn-primary" disabled={busy || !valid.length} onClick={run}>
                ייבוא {valid.length} משחקים
              </button>
              {busy && (
                <span role="status">
                  מייבא… {progress}/{valid.length}
                </span>
              )}
            </div>
          </>
        )}
        {done && (
          <p className={done.failed ? 'error-note' : 'ok-note'} role="status">
            יובאו {done.ok} משחקים{done.failed ? `, ${done.failed} נכשלו` : ''}.{' '}
            <Link to="/admin/games">לרשימת המשחקים</Link>
          </p>
        )}
      </div>
    </div>
  );
}
