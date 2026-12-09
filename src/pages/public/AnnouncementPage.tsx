import { Link, useParams } from 'react-router-dom';
import { Seo, truncate } from '../../components/Seo';
import { DateText, ErrorNote, Loading } from '../../components/ui';
import { Img } from '../../components/Img';
import { RichText } from '../../components/RichText';
import { getPublished } from '../../lib/content';
import { publicFileUrl } from '../../lib/firebase';
import { useAsync } from '../../lib/useAsync';
import type { Announcement } from '../../lib/types';
import NotFound from './NotFound';

export function AnnouncementView({ n, admin }: { n: Announcement; admin?: boolean }) {
  return (
    <article className="content-article">
      <header className="article-header">
        <div className="container narrow">
          <p className="kicker">
            <Link to="/announcements">הודעות</Link>
            {n.publishDate && (
              <>
                {' · '}
                <DateText iso={n.publishDate} />
              </>
            )}
          </p>
          <h1>{n.title}</h1>
          {n.summary && <p className="lead">{n.summary}</p>}
        </div>
      </header>
      <div className="container narrow">
        {n.image?.path && <Img image={n.image} className="article-image" showCaption admin={admin} loading="eager" />}
        <RichText text={n.body} />
      </div>
    </article>
  );
}

export default function AnnouncementPage() {
  const { id = '' } = useParams();
  const { data, error, loading } = useAsync(() => getPublished<Announcement>('announcements', id), [id]);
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
      <AnnouncementView n={data} />
    </>
  );
}
