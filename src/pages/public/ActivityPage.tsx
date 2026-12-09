import { Link, useParams } from 'react-router-dom';
import { Seo, truncate } from '../../components/Seo';
import { DateText, ErrorNote, Loading } from '../../components/ui';
import { Img } from '../../components/Img';
import { RichText } from '../../components/RichText';
import { getPublished } from '../../lib/content';
import { publicFileUrl } from '../../lib/firebase';
import { useAsync } from '../../lib/useAsync';
import { todayIso } from '../../lib/dates';
import type { Activity } from '../../lib/types';
import NotFound from './NotFound';

export function ActivityView({ a, admin }: { a: Activity; admin?: boolean }) {
  const isPast = a.startDate && (a.endDate || a.startDate) < todayIso();
  return (
    <article className="content-article">
      <header className="article-header">
        <div className="container narrow">
          <p className="kicker">
            <Link to="/activities">פעילות העמותה</Link>
            {isPast && ' · פעילות קודמת'}
          </p>
          <h1>{a.title}</h1>
          {a.summary && <p className="lead">{a.summary}</p>}
        </div>
      </header>
      <div className="container narrow">
        {(a.startDate || a.time || a.location || a.linkUrl) && (
          <dl className="details">
            {a.startDate && (
              <div>
                <dt>תאריך</dt>
                <dd>
                  <DateText iso={a.startDate} end={a.endDate} />
                </dd>
              </div>
            )}
            {a.time && (
              <div>
                <dt>שעה</dt>
                <dd>
                  <bdi>{a.time}</bdi>
                </dd>
              </div>
            )}
            {a.location && (
              <div>
                <dt>מקום</dt>
                <dd>{a.location}</dd>
              </div>
            )}
            {a.linkUrl && (
              <div className="details-action">
                <dt className="visually-hidden">קישור</dt>
                <dd>
                  <a href={a.linkUrl} className="btn btn-primary" target="_blank" rel="noopener noreferrer">
                    {a.linkLabel || 'להרשמה ולפרטים'}
                    <span className="visually-hidden"> (ייפתח בחלון חדש)</span>
                  </a>
                </dd>
              </div>
            )}
          </dl>
        )}
        {a.image?.path && <Img image={a.image} className="article-image" showCaption admin={admin} loading="eager" />}
        <RichText text={a.body} />
      </div>
    </article>
  );
}

export default function ActivityPage() {
  const { id = '' } = useParams();
  const { data, error, loading } = useAsync(() => getPublished<Activity>('activities', id), [id]);
  if (loading) return <Loading />;
  if (error) return <ErrorNote error={error} />;
  if (!data) return <NotFound />;
  return (
    <>
      <Seo
        title={data.title}
        description={truncate(data.summary || data.body)}
        image={data.image?.path ? publicFileUrl(data.image.path) : undefined}
        type="article"
      />
      <ActivityView a={data} />
    </>
  );
}
