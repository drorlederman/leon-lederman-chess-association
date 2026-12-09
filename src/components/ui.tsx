import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { formatDate, formatDateRange } from '../lib/dates';
import type { Activity, Announcement, Tribute } from '../lib/types';
import { Img } from './Img';

export function PageHeader({ title, lead, kicker }: { title: string; lead?: ReactNode; kicker?: string }) {
  return (
    <div className="page-header">
      <div className="container narrow">
        {kicker && <p className="kicker">{kicker}</p>}
        <h1>{title}</h1>
        {lead && <div className="lead">{lead}</div>}
      </div>
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <p className="empty-state">{children}</p>;
}

export function Loading() {
  return (
    <div className="loading" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      טוען…
    </div>
  );
}

export function ErrorNote({ error }: { error: unknown }) {
  console.error(error);
  return (
    <p className="error-note" role="alert">
      אירעה שגיאה בטעינת התוכן. נסו לרענן את העמוד.
    </p>
  );
}

/** תאריך עם תגית time תקנית, מבודד מכיוון הטקסט שסביבו */
export function DateText({ iso, end }: { iso?: string; end?: string }) {
  if (!iso) return null;
  return (
    <time dateTime={iso}>
      <bdi>{end ? formatDateRange(iso, end) : formatDate(iso)}</bdi>
    </time>
  );
}

export function ActivityCard({ a, headingLevel = 3 }: { a: Activity; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as 'h2' | 'h3';
  return (
    <article className={`card activity-card${a.featured ? ' is-featured' : ''}`}>
      {a.image?.path && <Img image={a.image} className="card-media" />}
      <div className="card-body">
        {a.featured && <span className="badge">פעילות מובילה</span>}
        <H className="card-title">
          <Link to={`/activities/${a.id}`} className="stretched">
            {a.title}
          </Link>
        </H>
        {(a.startDate || a.location) && (
          <p className="meta">
            {a.startDate && <DateText iso={a.startDate} end={a.endDate} />}
            {a.startDate && a.time && <span> · <bdi>{a.time}</bdi></span>}
            {a.location && (
              <span>
                {a.startDate ? ' · ' : ''}
                {a.location}
              </span>
            )}
          </p>
        )}
        {a.summary && <p className="card-summary">{a.summary}</p>}
      </div>
    </article>
  );
}

export function AnnouncementItem({ n, headingLevel = 3 }: { n: Announcement; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as 'h2' | 'h3';
  return (
    <article className="list-item">
      <p className="meta">
        <DateText iso={n.publishDate} />
      </p>
      <H className="list-title">
        <Link to={`/announcements/${n.id}`}>{n.title}</Link>
      </H>
      {n.summary && <p>{n.summary}</p>}
    </article>
  );
}

export function TributeItem({ t, base }: { t: Tribute; base: 'eulogies' | 'letters' }) {
  return (
    <li className="tribute-item">
      <Link to={`/memorial/${base}/${t.id}`}>
        <span className="tribute-title">{t.title}</span>
        {(t.author || t.date) && (
          <span className="meta">
            {t.author}
            {t.author && t.date && ' · '}
            <DateText iso={t.date} />
          </span>
        )}
      </Link>
    </li>
  );
}
