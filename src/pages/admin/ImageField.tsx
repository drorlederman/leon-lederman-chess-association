import { useEffect, useId, useState } from 'react';
import { adminImageUrl, uploadImage } from '../../lib/admin';
import type { ImageRef, Kind } from '../../lib/types';

interface Props {
  label: string;
  kind: Kind;
  docId: string;
  value: ImageRef | null | undefined;
  required?: boolean;
  onChange: (v: ImageRef | null) => void;
  /** נקרא כשקובץ שהועלה בעריכה הנוכחית הוחלף/הוסר לפני שמירה */
  onDiscard: (path: string) => void;
}

export function ImageField({ label, kind, docId, value, required, onChange, onDiscard }: Props) {
  const id = useId();
  const [url, setUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    let alive = true;
    setUrl(null);
    if (value?.path) adminImageUrl(value.path).then((u) => alive && setUrl(u)).catch(() => alive && setUrl(null));
    return () => {
      alive = false;
    };
  }, [value?.path]);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setErr('');
    setBusy(true);
    try {
      const path = await uploadImage(kind, docId, file);
      if (value?.path) onDiscard(value.path);
      onChange({ path, alt: value?.alt ?? '', caption: value?.caption ?? '' });
    } catch (e) {
      setErr((e as Error).message || 'ההעלאה נכשלה');
    } finally {
      setBusy(false);
    }
  }

  return (
    <fieldset className="field image-field">
      <legend>
        {label}
        {required && <span className="req"> (חובה)</span>}
      </legend>
      {value?.path ? (
        <div className="image-field-preview">
          {url ? <img src={url} alt="" /> : <div className="img-placeholder" aria-hidden="true" />}
          <div className="image-field-meta">
            <label htmlFor={`${id}-alt`}>
              טקסט חלופי (תיאור התמונה לקוראי מסך) <span className="req">(חובה לפרסום)</span>
            </label>
            <input
              id={`${id}-alt`}
              type="text"
              value={value.alt ?? ''}
              onChange={(e) => onChange({ ...value, alt: e.target.value })}
            />
            <label htmlFor={`${id}-caption`}>כיתוב (אופציונלי, יוצג מתחת לתמונה)</label>
            <input
              id={`${id}-caption`}
              type="text"
              value={value.caption ?? ''}
              onChange={(e) => onChange({ ...value, caption: e.target.value })}
            />
            <div className="row-actions">
              <label className="btn btn-ghost btn-sm file-btn">
                החלפת תמונה
                <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" onChange={(e) => onFile(e.target.files?.[0])} />
              </label>
              <button
                type="button"
                className="btn btn-ghost btn-sm btn-danger"
                onClick={() => {
                  onDiscard(value.path);
                  onChange(null);
                }}
              >
                הסרת תמונה
              </button>
            </div>
          </div>
        </div>
      ) : (
        <label className="btn btn-ghost file-btn">
          {busy ? 'מעלה…' : 'העלאת תמונה'}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            disabled={busy}
            onChange={(e) => onFile(e.target.files?.[0])}
            aria-describedby={`${id}-hint`}
          />
        </label>
      )}
      <p id={`${id}-hint`} className="hint">
        JPG, PNG, WebP, GIF או AVIF, עד 15MB. התמונה תהיה פרטית עד לפרסום התוכן.
      </p>
      {busy && value?.path && <p role="status">מעלה…</p>}
      {err && (
        <p className="error-note" role="alert">
          {err}
        </p>
      )}
    </fieldset>
  );
}
