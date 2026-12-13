import { Seo, truncate } from '../../components/Seo';
import { EmptyState, ErrorNote, Loading, TributeItem } from '../../components/ui';
import { Img } from '../../components/Img';
import { GalleryTimeline } from '../../components/GalleryTimeline';
import { ContributionForm } from '../../components/ContributionForm';
import { RichText } from '../../components/RichText';
import { getPublished, listPublished, sortGallery, sortTributes } from '../../lib/content';
import { publicFileUrl } from '../../lib/firebase';
import { useAsync } from '../../lib/useAsync';
import type { GalleryItem, Game, MemorialPage, Tribute } from '../../lib/types';
import { Link } from 'react-router-dom';
import { GameRow, sortGames } from './Games';

async function loadMemorial() {
  const [page, eulogies, letters, gallery, games] = await Promise.all([
    getPublished<MemorialPage>('pages', 'memorial'),
    listPublished<Tribute>('eulogies'),
    listPublished<Tribute>('letters'),
    listPublished<GalleryItem>('gallery'),
    listPublished<Game>('games').catch(() => [] as Game[]),
  ]);
  const sorted = sortGames(games);
  const featured = sorted.filter((g) => g.featured);
  return {
    page,
    eulogies: sortTributes(eulogies),
    letters: sortTributes(letters),
    gallery: sortGallery(gallery),
    games: (featured.length ? featured : sorted).slice(0, 6),
    gamesTotal: games.length,
  };
}

export function MemorialIntro({ page, admin }: { page: MemorialPage | null; admin?: boolean }) {
  return (
    <header className="memorial-hero">
      <div className="container memorial-hero-inner">
        {page?.image?.path && (
          <Img image={page.image} className="memorial-portrait" showCaption admin={admin} loading="eager" />
        )}
        <div className="memorial-hero-text">
          <h1>לזכרו של לאון לדרמן</h1>
          {page?.lifeStory ? (
            <section aria-label="סיפור חייו">
              <RichText text={page.lifeStory} className="memorial-story" />
            </section>
          ) : null}
        </div>
      </div>
    </header>
  );
}

export default function Memorial() {
  const { data, error, loading } = useAsync(loadMemorial, []);
  const image = data?.page?.image?.path ? publicFileUrl(data.page.image.path) : undefined;

  return (
    <>
      <Seo title="לזכרו של לאון" description={truncate(data?.page?.lifeStory)} image={image} />
      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorNote error={error} />
      ) : (
        <>
          <MemorialIntro page={data!.page} />
          <div className="container memorial-sections">
            <nav className="memorial-toc" aria-label="מדורי עמוד הזיכרון">
              <a href="#eulogies">הספדים</a>
              <a href="#letters">מכתבים</a>
              <a href="#games">המשחקים של לאון</a>
              <a href="#gallery">גלריית תמונות</a>
              <a href="#share">שתפו זיכרון</a>
            </nav>

            <section id="eulogies" aria-labelledby="eulogies-title" className="memorial-section">
              <h2 id="eulogies-title">הספדים</h2>
              {data!.eulogies.length ? (
                <ul className="tribute-list">
                  {data!.eulogies.map((t) => (
                    <TributeItem key={t.id} t={t} base="eulogies" />
                  ))}
                </ul>
              ) : (
                <EmptyState>עדיין לא פורסמו הספדים.</EmptyState>
              )}
            </section>

            <section id="letters" aria-labelledby="letters-title" className="memorial-section">
              <h2 id="letters-title">מכתבים</h2>
              {data!.letters.length ? (
                <ul className="tribute-list">
                  {data!.letters.map((t) => (
                    <TributeItem key={t.id} t={t} base="letters" />
                  ))}
                </ul>
              ) : (
                <EmptyState>עדיין לא פורסמו מכתבים.</EmptyState>
              )}
            </section>

            <section id="games" aria-labelledby="games-title" className="memorial-section games-section">
              <h2 id="games-title">המשחקים של לאון</h2>
              {data!.games.length ? (
                <>
                  <ul className="tribute-list">
                    {data!.games.map((g) => (
                      <GameRow key={g.id} g={g} />
                    ))}
                  </ul>
                  <p>
                    <Link to="/memorial/games" className="btn btn-wood">
                      לכל המשחקים{data!.gamesTotal > data!.games.length ? ` (${data!.gamesTotal})` : ''}
                    </Link>
                  </p>
                </>
              ) : (
                <EmptyState>המשחקים של לאון יתווספו כאן בקרוב.</EmptyState>
              )}
            </section>

            <section id="gallery" aria-labelledby="gallery-title" className="memorial-section">
              <h2 id="gallery-title">גלריית תמונות</h2>
              {data!.gallery.length ? (
                <GalleryTimeline items={data!.gallery} />
              ) : (
                <EmptyState>תמונות יתווספו לגלריה בהמשך.</EmptyState>
              )}
            </section>

            <section id="share" aria-labelledby="share-title" className="memorial-section share-section">
              <h2 id="share-title">שתפו זיכרון</h2>
              <p>
                הכרתם את לאון? אתם מוזמנים לכתוב הספד, זיכרון או מכתב. הדברים יפורסמו בעמוד הזה לאחר אישור המשפחה.
              </p>
              <ContributionForm mode="tribute" />
            </section>
          </div>
        </>
      )}
    </>
  );
}
