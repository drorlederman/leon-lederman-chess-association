import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteObject, ref } from 'firebase/storage';
import { storage } from '../../lib/services';
import { adminGet, deleteContent, newDocId, rotateFiles, saveDoc } from '../../lib/admin';
import { KINDS, PAGE_DEFS, type FieldDef } from '../../lib/schemas';
import type { BaseDoc, ImageRef, Kind, Status } from '../../lib/types';
import { ErrorNote, Loading } from '../../components/ui';
import NotFound from '../public/NotFound';
import { ImageField } from './ImageField';
import { Preview } from './Preview';
import { StatusBadge } from './Dashboard';
import { imagesMissingAlt, missingFields } from './missing';
import { ChessField } from './ChessFields';
import { parseLine } from '../../lib/chess';

type Data = Record<string, unknown>;

function resolve(kindParam: string, idParam: string) {
  if (kindParam === 'pages') {
    const def = PAGE_DEFS[idParam as keyof typeof PAGE_DEFS];
    if (!def) return null;
    return { kind: 'pages' as Kind, label: def.label, singular: 'עמוד', fields: def.fields, publicPath: def.publicPath, isPage: true };
  }
  const def = KINDS[kindParam as keyof typeof KINDS];
  if (!def) return null;
  return {
    kind: def.kind as Kind,
    label: def.label,
    singular: def.singular,
    fields: def.fields,
    publicPath: def.publicPath?.(idParam),
    isPage: false,
  };
}

export default function ContentEditor({ pages }: { pages?: boolean }) {
  const params = useParams();
  const kindParam = pages ? 'pages' : params.kind ?? '';
  const idParam = params.id ?? '';
  const def = resolve(kindParam, idParam);
  const isNew = idParam === 'new';
  const [docId] = useState(() => (isNew && def ? newDocId(def.kind) : idParam));
  const navigate = useNavigate();

  const [previous, setPrevious] = useState<Data | null>(null);
  const [form, setForm] = useState<Data>({});
  const [loading, setLoading] = useState(!isNew);
  const [loadError, setLoadError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const [preview, setPreview] = useState(false);
  const [dirty, setDirty] = useState(false);
  // קבצים שהועלו בעריכה זו ולא נשמרו — יימחקו אם יוחלפו
  const sessionUploads = useRef(new Set<string>());
  const msgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!def || isNew) return;
    let alive = true;
    setLoading(true);
    adminGet<BaseDoc>(def.kind, docId)
      .then((d) => {
        if (!alive) return;
        if (d) {
          const { id: _id, ...rest } = d;
          void _id;
          setPrevious(rest);
          setForm(rest);
        }
        setLoading(false);
      })
      .catch((e) => {
        if (alive) {
          setLoadError(e);
          setLoading(false);
        }
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kindParam, docId]);

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  const status = (previous?.status as Status | undefined) ?? undefined;
  const missing = useMemo(() => (def ? missingFields(def.fields, form) : []), [def, form]);

  if (!def) return <NotFound />;
  if (loading) return <Loading />;
  if (loadError) return <ErrorNote error={loadError} />;

  function set(name: string, value: unknown) {
    setForm((f) => ({ ...f, [name]: value }));
    setDirty(true);
  }

  function discard(path: string) {
    if (sessionUploads.current.has(path)) {
      sessionUploads.current.delete(path);
      deleteObject(ref(storage, path)).catch(() => {});
    }
  }

  function validate(target: Status): string | null {
    for (const f of def!.fields) {
      if (f.required && missingFields([f], form).length) return `יש למלא את השדה "${f.label}".`;
    }
    if (target === 'published') {
      const noAlt = imagesMissingAlt(def!.fields, form);
      if (noAlt.length) return `יש להוסיף טקסט חלופי לתמונה בשדה "${noAlt[0].label}" לפני פרסום.`;
    }
    for (const f of def!.fields) {
      if ((f.type === 'moves' || f.type === 'pgn') && form[f.name]) {
        const r = parseLine(form[f.name] as string);
        if (r.error) return `השדה "${f.label}" אינו תקין: ${r.error}`;
      }
    }
    const s = form.startDate as string | undefined;
    const e = form.endDate as string | undefined;
    if (s && e && e < s) return 'תאריך הסיום מוקדם מתאריך ההתחלה.';
    return null;
  }

  function announce(type: 'ok' | 'error', text: string) {
    setMessage({ type, text });
    requestAnimationFrame(() => msgRef.current?.focus());
  }

  async function run(target: Status, opts: { rotate?: boolean } = {}) {
    const problem = validate(target);
    if (problem) {
      announce('error', problem);
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      const saved = await saveDoc(def!.kind, docId, form, target, previous);
      if (opts.rotate) await rotateFiles(def!.kind, docId);
      const fresh = await adminGet<BaseDoc>(def!.kind, docId);
      const { id: _id, ...rest } = fresh ?? ({ id: docId, ...saved } as BaseDoc);
      void _id;
      sessionUploads.current.clear();
      setPrevious(rest);
      setForm(rest);
      setDirty(false);
      announce(
        'ok',
        target === 'published'
          ? status === 'published'
            ? 'השינויים נשמרו ומוצגים באתר.'
            : 'התוכן פורסם ומוצג באתר.'
          : opts.rotate
            ? 'הפרסום בוטל. התוכן והתמונות שלו אינם נגישים עוד לציבור.'
            : 'הטיוטה נשמרה. היא אינה מוצגת לציבור.',
      );
      if (isNew) navigate(`/admin/${def!.kind}/${docId}`, { replace: true });
    } catch (e) {
      console.error(e);
      announce('error', 'השמירה נכשלה. בדקו את החיבור ואת הרשאות הניהול ונסו שוב.');
    } finally {
      setBusy(false);
    }
  }

  async function onDelete() {
    if (!window.confirm('למחוק את הפריט לצמיתות, כולל התמונות שלו? לא ניתן לבטל פעולה זו.')) return;
    setBusy(true);
    try {
      await deleteContent(def!.kind, docId);
      sessionUploads.current.forEach((p) => discard(p));
      navigate(`/admin/${def!.kind}`, { replace: true });
    } catch (e) {
      console.error(e);
      announce('error', 'המחיקה נכשלה.');
      setBusy(false);
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    run(status === 'published' ? 'published' : 'draft');
  };

  const title = def.isPage
    ? `עריכת עמוד: ${def.label}`
    : isNew
      ? `${def.singular} חדש${def.singular.endsWith('ה') ? 'ה' : ''}`
      : `עריכת ${def.singular}`;

  return (
    <div className="editor">
      <div className="admin-title-row">
        <div>
          <p className="crumbs">
            <Link to="/admin">ניהול</Link> ›{' '}
            {def.isPage ? 'עמודי האתר' : <Link to={`/admin/${def.kind}`}>{def.label}</Link>}
          </p>
          <h1>{title}</h1>
        </div>
        <div className="editor-status">
          <StatusBadge status={status ?? (def.isPage ? undefined : 'draft')} />
          {dirty && <span className="badge badge-warn">שינויים שלא נשמרו</span>}
          {status === 'published' && def.publicPath && (
            <Link to={def.publicPath} target="_blank" rel="noopener">
              צפייה באתר
            </Link>
          )}
        </div>
      </div>

      <div ref={msgRef} tabIndex={-1} aria-live="polite" className="editor-message-wrap">
        {message && (
          <p className={message.type === 'ok' ? 'ok-note' : 'error-note'} role={message.type === 'error' ? 'alert' : 'status'}>
            {message.text}
          </p>
        )}
      </div>

      {missing.length > 0 && !preview && (
        <p className="todo">
          <span className="badge badge-todo">להשלמה</span> {missing.map((f) => f.label).join(', ')}
          <span className="muted"> — סימון זה מוצג בממשק הניהול בלבד.</span>
        </p>
      )}

      <div className="editor-toolbar" role="toolbar" aria-label="פעולות">
        <button type="button" className="btn btn-ghost" aria-pressed={preview} onClick={() => setPreview((p) => !p)}>
          {preview ? 'חזרה לעריכה' : 'תצוגה מקדימה'}
        </button>
        {status === 'published' ? (
          <>
            <button type="button" className="btn btn-primary" disabled={busy} onClick={() => run('published')}>
              שמירה ועדכון באתר
            </button>
            <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => run('draft', { rotate: true })}>
              ביטול פרסום
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => run('draft')}>
              שמירת טיוטה
            </button>
            <button type="button" className="btn btn-primary" disabled={busy} onClick={() => run('published')}>
              פרסום
            </button>
          </>
        )}
        {!def.isPage && previous && (
          <button type="button" className="btn btn-ghost btn-danger" disabled={busy} onClick={onDelete}>
            מחיקה
          </button>
        )}
        {busy && (
          <span role="status" className="muted">
            שומר…
          </span>
        )}
      </div>

      {preview ? (
        <section className="preview-frame" aria-label="תצוגה מקדימה">
          <p className="preview-label">תצוגה מקדימה — כך ייראה התוכן באתר (לא נשמר עדיין)</p>
          <Preview kind={def.kind} id={docId} data={form} />
        </section>
      ) : (
        <form className="editor-form" onSubmit={onSubmit} noValidate>
          {def.fields.map((f) => (
            <Field
              key={f.name}
              f={f}
              value={form[f.name]}
              onChange={(v) => set(f.name, v)}
              kind={def.kind}
              docId={docId}
              onDiscard={discard}
              onUploaded={(p) => sessionUploads.current.add(p)}
              todo={missing.includes(f)}
              form={form}
              setMany={(patch) => {
                setForm((cur) => ({ ...cur, ...patch }));
                setDirty(true);
              }}
            />
          ))}
        </form>
      )}
    </div>
  );
}

function Field({
  f,
  value,
  onChange,
  kind,
  docId,
  onDiscard,
  onUploaded,
  todo,
  form,
  setMany,
}: {
  f: FieldDef;
  value: unknown;
  onChange: (v: unknown) => void;
  kind: Kind;
  docId: string;
  onDiscard: (p: string) => void;
  onUploaded: (p: string) => void;
  todo: boolean;
  form: Data;
  setMany: (patch: Data) => void;
}) {
  const id = `f-${f.name}`;
  if (f.type === 'moves' || f.type === 'pgn' || f.type === 'movenotes') {
    return <ChessField f={f} value={value} onChange={onChange} form={form} setMany={setMany} todo={todo} />;
  }
  const hintId = f.help ? `${id}-hint` : undefined;
  if (f.type === 'image') {
    return (
      <ImageField
        label={f.label}
        kind={kind}
        docId={docId}
        value={value as ImageRef | null}
        required={f.required}
        onDiscard={onDiscard}
        onChange={(v) => {
          if (v?.path && v.path !== (value as ImageRef | null)?.path) onUploaded(v.path);
          onChange(v);
        }}
      />
    );
  }
  if (f.type === 'checkbox') {
    return (
      <div className="field field-check">
        <input id={id} type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} />
        <label htmlFor={id}>{f.label}</label>
      </div>
    );
  }
  const common = {
    id,
    'aria-describedby': hintId,
    'aria-required': f.required || undefined,
    dir: f.ltr ? 'ltr' : 'auto',
  } as const;
  return (
    <div className="field">
      <label htmlFor={id}>
        {f.label}
        {f.required && <span className="req"> (חובה)</span>}
        {todo && !f.required && <span className="badge badge-todo">להשלמה</span>}
      </label>
      {f.type === 'select' ? (
        <select {...common} value={(value as string) ?? f.options?.[0]?.value ?? ''} onChange={(e) => onChange(e.target.value)}>
          {f.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : f.type === 'textarea' ? (
        <textarea
          {...common}
          rows={f.name === 'summary' || f.name === 'intro' ? 3 : 10}
          value={(value as string) ?? ''}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : f.type === 'number' ? (
        <input
          {...common}
          type="number"
          inputMode="numeric"
          value={typeof value === 'number' ? value : ''}
          onChange={(e) => onChange(e.target.value === '' ? null : Number(e.target.value))}
        />
      ) : (
        <input {...common} type={f.type} value={(value as string) ?? ''} onChange={(e) => onChange(e.target.value)} />
      )}
      {f.help && (
        <p id={hintId} className="hint">
          {f.help}
        </p>
      )}
    </div>
  );
}
