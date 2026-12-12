import { Link, useParams } from 'react-router-dom';
import { adminList } from '../../lib/admin';
import { KINDS } from '../../lib/schemas';
import { useAsync } from '../../lib/useAsync';
import { DateText, ErrorNote, Loading } from '../../components/ui';
import type { BaseDoc } from '../../lib/types';
import { StatusBadge } from './Dashboard';
import { imagesMissingAlt, missingFields } from './missing';
import NotFound from '../public/NotFound';

export default function ContentList() {
  const { kind = '' } = useParams();
  const def = KINDS[kind as keyof typeof KINDS];
  const { data, error, loading } = useAsync(() => (def ? adminList<BaseDoc>(def.kind) : Promise.resolve([])), [kind]);
  if (!def) return <NotFound />;

  const items = (data ?? []).sort((a, b) => {
    const da = (a.startDate || a.publishDate || a.date || '') as string;
    const dbb = (b.startDate || b.publishDate || b.date || '') as string;
    return dbb.localeCompare(da);
  });

  return (
    <div>
      <div className="admin-title-row">
        <h1>{def.label}</h1>
        <div className="row-actions">
          {def.kind === 'games' && (
            <Link to="/admin/games/import" className="btn btn-ghost">
              ייבוא מקובץ PGN
            </Link>
          )}
          <Link to={`/admin/${def.kind}/new`} className="btn btn-primary">
            הוספת {def.singular}
          </Link>
        </div>
      </div>
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorNote error={error} />
      ) : items.length === 0 ? (
        <p className="empty-state">אין פריטים עדיין.</p>
      ) : (
        <table className="admin-table">
          <caption className="visually-hidden">רשימת {def.label}</caption>
          <thead>
            <tr>
              <th scope="col">{def.kind === 'gallery' ? 'כיתוב' : 'כותרת'}</th>
              <th scope="col">תאריך</th>
              <th scope="col">מצב</th>
              <th scope="col">הערות</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const title = (item[def.titleField] as string) || (item.image as { alt?: string })?.alt || 'ללא כותרת';
              const missing = missingFields(def.fields, item);
              const noAlt = imagesMissingAlt(def.fields, item);
              return (
                <tr key={item.id}>
                  <th scope="row">
                    <Link to={`/admin/${def.kind}/${item.id}`}>{title}</Link>
                    {item.featured === true && <span className="badge badge-wood">מובלט</span>}
                  </th>
                  <td>
                    <DateText iso={(item.startDate || item.publishDate || item.date) as string | undefined} />
                  </td>
                  <td>
                    <StatusBadge status={item.status} />
                  </td>
                  <td>
                    {missing.length > 0 && (
                      <span className="badge badge-todo" title={missing.map((f) => f.label).join(', ')}>
                        להשלמה: {missing.map((f) => f.label).join(', ')}
                      </span>
                    )}
                    {noAlt.length > 0 && <span className="badge badge-todo">חסר טקסט חלופי לתמונה</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
