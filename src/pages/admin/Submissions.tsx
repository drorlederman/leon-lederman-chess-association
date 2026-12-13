import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { approveSubmission, deleteSubmission, listSubmissions } from '../../lib/admin';
import { useAsync } from '../../lib/useAsync';
import { ErrorNote, Loading } from '../../components/ui';
import { RichText } from '../../components/RichText';
import type { Submission } from '../../lib/types';

const TYPE_LABEL = { eulogy: 'הספד', letter: 'זיכרון / מכתב', comment: 'תגובה' } as const;

function when(s: Submission) {
  const d = s.createdAt?.toDate();
  return d
    ? new Intl.DateTimeFormat('he-IL', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jerusalem' }).format(d)
    : '';
}

function targetPath(target?: string) {
  if (!target) return '';
  const [kind, id] = target.split('/');
  return `/memorial/${kind}/${id}`;
}

export default function Submissions() {
  const [version, setVersion] = useState(0);
  const { data, error, loading } = useAsync(listSubmissions, [version]);
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const navigate = useNavigate();

  if (loading) return <Loading />;
  if (error) return <ErrorNote error={error} />;
  const list = data!;

  async function act(s: Submission, action: 'publish' | 'edit' | 'delete') {
    if (action === 'delete' && !window.confirm(`למחוק לצמיתות את ההודעה של ${s.name}? לא ניתן לשחזר.`)) return;
    setBusy(s.id);
    setErr('');
    setMsg('');
    try {
      if (action === 'delete') {
        await deleteSubmission(s.id);
        setMsg(`ההודעה של ${s.name} נמחקה.`);
      } else {
        const res = await approveSubmission(s, action === 'publish');
        if (action === 'edit') return navigate(`/admin/${res.kind}/${res.id}`);
        setMsg(`ההודעה של ${s.name} פורסמה.`);
      }
      setVersion((v) => v + 1);
    } catch {
      setErr('הפעולה נכשלה. נסו שוב.');
    } finally {
      setBusy('');
    }
  }

  return (
    <div>
      <h1>הודעות מהציבור</h1>
      <p className="muted">
        הספדים, זיכרונות ותגובות שנשלחו מהאתר. שום דבר לא מתפרסם בלי אישור. באישור נוצר פריט באתר וההודעה המקורית,
        כולל כתובת הדוא"ל, נמחקת.
      </p>
      <div aria-live="polite">
        {msg && <p className="ok-note">{msg}</p>}
        {err && (
          <p className="error-note" role="alert">
            {err}
          </p>
        )}
      </div>
      {list.length === 0 ? (
        <p className="empty-state">אין הודעות ממתינות.</p>
      ) : (
        <ul className="submission-list">
          {list.map((s) => (
            <li key={s.id} className="admin-card submission">
              <p className="submission-head">
                <span className="badge">{TYPE_LABEL[s.type]}</span> <strong>{s.name}</strong>
                {s.relation && <span className="muted"> · {s.relation}</span>}
                <span className="muted"> · {when(s)}</span>
              </p>
              {s.type === 'comment' && s.target && (
                <p className="muted">
                  תגובה ל:{' '}
                  <Link to={targetPath(s.target)} target="_blank" rel="noopener">
                    {s.targetTitle || s.target}
                  </Link>
                </p>
              )}
              {s.title && <h2 className="submission-title">{s.title}</h2>}
              <RichText text={s.body} className="submission-body" />
              {s.email && (
                <p className="muted">
                  דוא"ל (פרטי, לא יפורסם):{' '}
                  <a href={`mailto:${s.email}`} dir="ltr">
                    {s.email}
                  </a>
                </p>
              )}
              <div className="toolbar">
                <button type="button" className="btn btn-primary btn-sm" disabled={!!busy} onClick={() => act(s, 'publish')}>
                  אישור ופרסום
                </button>
                <button type="button" className="btn btn-ghost btn-sm" disabled={!!busy} onClick={() => act(s, 'edit')}>
                  העברה לעריכה (כטיוטה)
                </button>
                <button type="button" className="btn btn-danger btn-sm" disabled={!!busy} onClick={() => act(s, 'delete')}>
                  מחיקה
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
