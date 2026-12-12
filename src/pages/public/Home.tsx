import { Link } from 'react-router-dom';
import { Seo, truncate } from '../../components/Seo';
import { ActivityCard, AnnouncementItem, EmptyState, ErrorNote, Loading } from '../../components/ui';
import { Img } from '../../components/Img';
import { RichText } from '../../components/RichText';
import { getPublished, groupActivities, listAnnouncements, listPublished } from '../../lib/content';
import { useAsync } from '../../lib/useAsync';
import { SITE_NAME } from '../../lib/site';
import type { Activity, HomePage, MemorialPage, Opening } from '../../lib/types';
import { HomeOpening } from './HomeOpening';

async function loadHome() {
  const [home, memorial, activities, announcements, openings] = await Promise.all([
    getPublished<HomePage>('pages', 'home'),
    getPublished<MemorialPage>('pages', 'memorial'),
    listPublished<Activity>('activities'),
    listAnnouncements(3),
    listPublished<Opening>('openings').catch(() => [] as Opening[]),
  ]);
  const { upcoming, ongoing } = groupActivities(activities);
  const current = [...upcoming, ...ongoing];
  const featured = current.filter((a) => a.featured);
  const highlights = (featured.length ? featured : current).slice(0, 3);
  return { home, memorial, highlights, announcements, openings };
}

export default function Home() {
  const { data, error, loading } = useAsync(loadHome, []);

  return (
    <>
      <Seo description={truncate(data?.home?.intro)} />
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero-inner">
          <h1 id="hero-title">{SITE_NAME}</h1>
          {data?.home?.intro && <p className="hero-lead">{data.home.intro}</p>}
          <div className="hero-actions">
            <Link to="/activities" className="btn btn-primary">
              לפעילויות השחמט שלנו
            </Link>
            <Link to="/announcements" className="btn btn-ghost">
              הודעות אחרונות
            </Link>
          </div>
        </div>
      </section>

      <div className="container home-grid">
        <section className="home-section" aria-labelledby="highlights-title">
          <div className="section-head">
            <h2 id="highlights-title">פעילויות מובילות</h2>
            <Link to="/activities" className="more-link">
              לכל הפעילויות
            </Link>
          </div>
          {loading ? (
            <Loading />
          ) : error ? (
            <ErrorNote error={error} />
          ) : data!.highlights.length ? (
            <div className="card-grid">
              {data!.highlights.map((a) => (
                <ActivityCard key={a.id} a={a} />
              ))}
            </div>
          ) : (
            <EmptyState>פעילויות חדשות יפורסמו כאן בקרוב.</EmptyState>
          )}
        </section>

        <section className="home-section" aria-labelledby="news-title">
          <div className="section-head">
            <h2 id="news-title">הודעות אחרונות</h2>
            <Link to="/announcements" className="more-link">
              לכל ההודעות
            </Link>
          </div>
          {loading ? (
            <Loading />
          ) : error ? null : data!.announcements.length ? (
            <div className="list">
              {data!.announcements.map((n) => (
                <AnnouncementItem key={n.id} n={n} />
              ))}
            </div>
          ) : (
            <EmptyState>אין הודעות חדשות כרגע.</EmptyState>
          )}
        </section>
      </div>

      {data && data.openings.length > 0 && <HomeOpening openings={data.openings} />}

      <section className="memorial-corner" aria-labelledby="memorial-corner-title">
        <div className="container memorial-corner-inner">
          {data?.memorial?.image?.path && <Img image={data.memorial.image} className="memorial-corner-img" />}
          <div>
            <p className="kicker">פינת זיכרון</p>
            <h2 id="memorial-corner-title">לזכרו של לאון לדרמן</h2>
            {data?.home?.memorialTeaser && <RichText text={data.home.memorialTeaser} />}
            <Link to="/memorial" className="btn btn-wood">
              לעמוד הזיכרון המלא
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
