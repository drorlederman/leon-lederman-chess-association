import { Link } from 'react-router-dom';
import { adminList, listSubmissions } from '../../lib/admin';
import { KINDS, PAGE_DEFS } from '../../lib/schemas';
import { useAsync } from '../../lib/useAsync';
import { ErrorNote, Loading } from '../../components/ui';
import type { BaseDoc } from '../../lib/types';
import { missingFields } from './missing';

async function load() {
  const pages = await adminList<BaseDoc>('pages');
  const kinds = await Promise.all(
    Object.values(KINDS).map(async (k) => {
      const items = await adminList<BaseDoc>(k.kind);
      return {
        def: k,
        total: items.length,
        published: items.filter((i) => i.status === 'published').length,
      };
    }),
  );
  const pending = (await listSubmissions()).length;
  return { pages, kinds, pending };
}

export default function Dashboard() {
  const { data, error, loading } = useAsync(load, []);
  if (loading) return <Loading />;
  if (error) return <ErrorNote error={error} />;
  const { pages, kinds, pending } = data!;

  return (
    <div>
      <h1>סקירה</h1>
      <p className={pending ? 'notice-pending' : 'muted'}>
        <Link to="/admin/submissions">
          {pending ? `${pending === 1 ? 'הודעה אחת ממתינה' : `${pending} הודעות ממתינות`} לאישור מהציבור` : 'אין הודעות ממתינות מהציבור'}
        </Link>
      </p>
      <section aria-labelledby="pages-title" className="admin-section">
        <h2 id="pages-title">עמודי האתר</h2>
        <ul className="admin-cards">
          {(Object.keys(PAGE_DEFS) as (keyof typeof PAGE_DEFS)[]).map((id) => {
            const def = PAGE_DEFS[id];
            const doc = pages.find((p) => p.id === id);
            const missing = missingFields(def.fields, doc);
            return (
              <li key={id} className="admin-card">
                <h3>
                  <Link to={`/admin/pages/${id}`}>{def.label}</Link>
                </h3>
                <StatusBadge status={doc?.status} />
                {missing.length > 0 && (
                  <p className="todo">
                    <span className="badge badge-todo">להשלמה</span> {missing.map((f) => f.label).join(', ')}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </section>
      <section aria-labelledby="content-title" className="admin-section">
        <h2 id="content-title">תוכן</h2>
        <ul className="admin-cards">
          {kinds.map(({ def, total, published }) => (
            <li key={def.kind} className="admin-card">
              <h3>
                <Link to={`/admin/${def.kind}`}>{def.label}</Link>
              </h3>
              <p className="muted">
                {total === 0 ? 'אין פריטים עדיין' : `${published} מפורסמים מתוך ${total}`}
              </p>
              <Link to={`/admin/${def.kind}/new`} className="btn btn-sm btn-ghost">
                הוספת {def.singular}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function StatusBadge({ status }: { status?: string }) {
  if (status === 'published') return <span className="badge badge-ok">מפורסם</span>;
  if (status === 'draft') return <span className="badge">טיוטה</span>;
  return <span className="badge badge-todo">טרם נוצר</span>;
}
