import { ActivityView } from '../public/ActivityPage';
import { AnnouncementView } from '../public/AnnouncementPage';
import { TributeView } from '../public/TributePage';
import { MemorialIntro } from '../public/Memorial';
import { AboutView } from '../public/About';
import { Img } from '../../components/Img';
import { RichText } from '../../components/RichText';
import { SITE_NAME } from '../../lib/site';
import type { Activity, Announcement, GalleryItem, Game, Kind, Opening, Tribute } from '../../lib/types';
import { OpeningView } from '../public/Openings';
import { GameView } from '../public/Games';

export function Preview({ kind, id, data }: { kind: Kind; id: string; data: Record<string, unknown> }) {
  const d = { id, status: 'draft', ...data } as never;
  switch (kind) {
    case 'activities':
      return <ActivityView a={d as Activity} admin />;
    case 'announcements':
      return <AnnouncementView n={d as Announcement} admin />;
    case 'eulogies':
    case 'letters':
      return <TributeView t={d as Tribute} kind={kind} admin />;
    case 'openings':
      return <OpeningView o={d as Opening} headingLevel={2} />;
    case 'games':
      return <GameView g={d as Game} />;
    case 'gallery': {
      const g = d as GalleryItem;
      return (
        <div className="container narrow">
          <figure>
            <Img image={g.image} className="article-image" admin />
            {g.caption && <figcaption>{g.caption}</figcaption>}
          </figure>
        </div>
      );
    }
    case 'comments': {
      const c = d as { name?: string; relation?: string; body?: string };
      return (
        <div className="container narrow comments">
          <ol className="comment-list">
            <li className="comment">
              <p className="comment-author">
                <strong>{c.name}</strong>
                {c.relation && <span className="muted"> · {c.relation}</span>}
              </p>
              <RichText text={c.body} />
            </li>
          </ol>
        </div>
      );
    }
    case 'pages':
      if (id === 'memorial') return <MemorialIntro page={d} admin />;
      if (id === 'about') return <AboutView page={d} admin />;
      return (
        <>
          <section className="hero">
            <div className="container hero-inner">
              <p className="hero-title-preview">{SITE_NAME}</p>
              {(data.intro as string) && <p className="hero-lead">{data.intro as string}</p>}
            </div>
          </section>
          <section className="memorial-corner">
            <div className="container">
              <p className="kicker">פינת זיכרון</p>
              <RichText text={data.memorialTeaser as string} />
            </div>
          </section>
        </>
      );
  }
}
