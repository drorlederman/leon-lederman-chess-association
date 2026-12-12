import { Link, useParams } from 'react-router-dom';
import { Seo, truncate } from '../../components/Seo';
import { EmptyState, ErrorNote, Loading, PageHeader } from '../../components/ui';
import { RichText } from '../../components/RichText';
import { LazyViewer } from '../../components/chess/LazyViewer';
import { getPublished, listPublished } from '../../lib/content';
import { parseLine } from '../../lib/chess';
import { useAsync } from '../../lib/useAsync';
import type { Opening } from '../../lib/types';
import NotFound from './NotFound';
import { Bidi } from '../../components/Bidi';

export function sortOpenings(list: Opening[]): Opening[] {
  return [...list].sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.title.localeCompare(b.title, 'he'));
}

function groupOf(o: Opening): string {
  const first = (o.moves || '').replace(/^\s*1\.\s*/, '').split(/\s+/)[0];
  if (first === 'e4') return '1.e4 — פתיחות רגלי המלך';
  if (first === 'd4') return '1.d4 — פתיחות רגלי המלכה';
  return 'פתיחות אגף ופתיחות אחרות';
}

export function OpeningMeta({ o }: { o: Opening }) {
  return (
    <p className="meta">
      {o.nameEn && (
        <bdi dir="ltr" className="opening-en">
          {o.nameEn}
        </bdi>
      )}
      {o.eco && (
        <>
          {o.nameEn && ' · '}
          <bdi dir="ltr">ECO {o.eco}</bdi>
        </>
      )}
      {o.level && (
        <>
          {(o.nameEn || o.eco) && ' · '}
          {o.level}
        </>
      )}
    </p>
  );
}

export default function Openings() {
  const { data, error, loading } = useAsync(() => listPublished<Opening>('openings').then(sortOpenings), []);
  const groups = new Map<string, Opening[]>();
  for (const o of data ?? []) {
    const g = groupOf(o);
    groups.set(g, [...(groups.get(g) ?? []), o]);
  }
  return (
    <>
      <Seo title="פתיחות בשחמט" description="פתיחות מקובלות בשחמט עם הסבר לכל מסע, רעיונות מרכזיים וטעויות נפוצות." />
      <PageHeader title="פתיחות בשחמט" lead="פתיחות מקובלות, מסע אחר מסע: מה המטרה של כל מסע, אילו תוכניות מתאימות לכל צד ואילו מלכודות כדאי להכיר." />
      <div className="container">
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorNote error={error} />
        ) : !data!.length ? (
          <EmptyState>פתיחות יתווספו כאן בקרוב.</EmptyState>
        ) : (
          [...groups.entries()].map(([g, items], gi) => (
            <section key={g} className="activity-group" aria-labelledby={`og-${gi}`}>
              <h2 id={`og-${gi}`}>
                <bdi>{g}</bdi>
              </h2>
              <ul className="opening-grid">
                {items.map((o) => (
                  <li key={o.id} className="card opening-card">
                    <div className="card-body">
                      <h3 className="card-title">
                        <Link to={`/openings/${o.id}`} className="stretched">
                          {o.title}
                        </Link>
                      </h3>
                      <OpeningMeta o={o} />
                      <p className="opening-moves" dir="ltr">
                        {o.moves.split(/\s+/).slice(0, 9).join(' ')}
                        {o.moves.split(/\s+/).length > 9 ? ' …' : ''}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
      </div>
    </>
  );
}

export function OpeningView({ o, headingLevel = 1 }: { o: Opening; headingLevel?: 1 | 2 }) {
  const line = parseLine(o.moves || '', o.moveNotes);
  const H = headingLevel === 1 ? 'h1' : 'h2';
  const Sub = headingLevel === 1 ? 'h2' : 'h3';
  return (
    <article className="content-article">
      <header className="article-header">
        <div className="container narrow">
          <p className="kicker">
            <Link to="/openings">פתיחות בשחמט</Link>
          </p>
          <H>{o.title}</H>
          <OpeningMeta o={o} />
          {o.summary && (
            <p className="lead">
              <Bidi text={o.summary} />
            </p>
          )}
        </div>
      </header>
      <div className="container">
        {line.error ? (
          <p className="error-note">רצף המסעים אינו חוקי: {line.error}</p>
        ) : (
          <LazyViewer plies={line.plies} startFen={line.startFen} orientation={o.orientation} label={`לוח: ${o.title}`} />
        )}
      </div>
      <div className="container narrow opening-ideas">
        {o.ideasWhite && (
          <section>
            <Sub>רעיונות ללבן</Sub>
            <RichText text={o.ideasWhite} />
          </section>
        )}
        {o.ideasBlack && (
          <section>
            <Sub>רעיונות לשחור</Sub>
            <RichText text={o.ideasBlack} />
          </section>
        )}
        {o.pitfalls && (
          <section>
            <Sub>מלכודות וטעויות נפוצות</Sub>
            <RichText text={o.pitfalls} />
          </section>
        )}
        {o.furtherStudy && (
          <section>
            <Sub>להעמקה</Sub>
            <RichText text={o.furtherStudy} />
          </section>
        )}
        <p>
          <Link to="/openings" className="more-link">
            לכל הפתיחות
          </Link>
        </p>
      </div>
    </article>
  );
}

export function OpeningPage() {
  const { id = '' } = useParams();
  const { data, error, loading } = useAsync(() => getPublished<Opening>('openings', id), [id]);
  if (loading) return <Loading />;
  if (error) return <ErrorNote error={error} />;
  if (!data) return <NotFound />;
  return (
    <>
      <Seo title={`${data.title}${data.nameEn ? ` (${data.nameEn})` : ''}`} description={truncate(data.summary)} type="article" />
      <OpeningView o={data} />
    </>
  );
}
