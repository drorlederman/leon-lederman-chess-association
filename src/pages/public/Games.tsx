import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Seo, truncate } from '../../components/Seo';
import { EmptyState, ErrorNote, Loading, PageHeader } from '../../components/ui';
import { linkify, RichText } from '../../components/RichText';
import { LazyViewer } from '../../components/chess/LazyViewer';
import { getPublished, listPublished } from '../../lib/content';
import { parseLine, RESULT_LABEL } from '../../lib/chess';
import { useAsync } from '../../lib/useAsync';
import type { Game } from '../../lib/types';
import NotFound from './NotFound';

export function sortGames(list: Game[]): Game[] {
  return [...list].sort((a, b) => (b.date || '').localeCompare(a.date || '') || (a.title || '').localeCompare(b.title || '', 'he'));
}

export function gameYear(g: Game): string {
  return (g.date || '').slice(0, 4);
}

function resultText(r?: string) {
  if (!r) return '';
  return r === '1/2-1/2' ? '½-½' : r;
}

export function GameRow({ g }: { g: Game }) {
  return (
    <li className="tribute-item game-item">
      <Link to={`/memorial/games/${g.id}`}>
        <span className="tribute-title">{g.title}</span>
        <span className="meta">
          {[g.event, gameYear(g)].filter(Boolean).join(' · ')}
          {g.result && (
            <>
              {' · '}
              <bdi dir="ltr">{resultText(g.result)}</bdi>
            </>
          )}
          {g.opening && ` · ${g.opening}`}
        </span>
      </Link>
    </li>
  );
}

export default function Games() {
  const { data, error, loading } = useAsync(() => listPublished<Game>('games').then(sortGames), []);
  const [q, setQ] = useState('');
  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t || !data) return data ?? [];
    return data.filter((g) =>
      [g.title, g.white, g.black, g.event, g.site, g.date, g.opening, g.eco].some((v) => v?.toLowerCase().includes(t)),
    );
  }, [data, q]);

  return (
    <>
      <Seo title="המשחקים של לאון" description="משחקי שחמט של לאון לדרמן, עם לוח אינטראקטיבי למעבר מסע אחר מסע." />
      <PageHeader
        kicker="לזכרו של לאון"
        title="המשחקים של לאון"
        lead="משחקים ששיחק לאון לאורך השנים. בחרו משחק כדי לעבור עליו מסע אחר מסע."
      />
      <div className="container narrow">
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorNote error={error} />
        ) : !data!.length ? (
          <EmptyState>המשחקים יתווספו כאן בקרוב.</EmptyState>
        ) : (
          <>
            {data!.length > 8 && (
              <div className="field games-search">
                <label htmlFor="games-q">חיפוש לפי יריב, תחרות, שנה או פתיחה</label>
                <input id="games-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} />
                <p className="hint" role="status" aria-live="polite">
                  {filtered.length} משחקים
                </p>
              </div>
            )}
            <ul className="tribute-list games-list">
              {filtered.map((g) => (
                <GameRow key={g.id} g={g} />
              ))}
            </ul>
          </>
        )}
        <p>
          <Link to="/memorial" className="more-link">
            חזרה לעמוד הזיכרון
          </Link>
        </p>
      </div>
    </>
  );
}

export function GameView({ g }: { g: Game }) {
  const line = parseLine(g.pgn);
  const facts: [string, string | undefined][] = [
    ['לבן', g.white],
    ['שחור', g.black],
    ['תוצאה', g.result ? `${resultText(g.result)}${RESULT_LABEL[g.result] ? ` (${RESULT_LABEL[g.result]})` : ''}` : undefined],
    ['תחרות', g.event],
    ['מקום', g.site],
    ['תאריך', g.date],
    ['סיבוב', g.round],
    ['פתיחה', [g.opening, g.eco && `ECO ${g.eco}`].filter(Boolean).join(' · ') || undefined],
  ];
  return (
    <article className="content-article">
      <header className="article-header">
        <div className="container narrow">
          <p className="kicker">
            <Link to="/memorial">לזכרו של לאון</Link> · <Link to="/memorial/games">המשחקים של לאון</Link>
          </p>
          <h1>{g.title}</h1>
        </div>
      </header>
      <div className="container narrow">
        <dl className="details">
          {facts
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>
                  <bdi>{v}</bdi>
                </dd>
              </div>
            ))}
        </dl>
        <RichText text={g.intro} />
      </div>
      <div className="container">
        {line.error ? (
          <p className="error-note">לא ניתן להציג את המשחק: {line.error}</p>
        ) : (
          <LazyViewer
            plies={line.plies}
            startFen={line.startFen}
            orientation={g.orientation}
            label={`לוח: ${g.title}`}
            emptyNote=""
          />
        )}
        {g.source && <p className="meta game-source">מקור: {linkify(g.source, "src")}</p>}
      </div>
    </article>
  );
}

export function GamePage() {
  const { id = '' } = useParams();
  const { data, error, loading } = useAsync(() => getPublished<Game>('games', id), [id]);
  if (loading) return <Loading />;
  if (error) return <ErrorNote error={error} />;
  if (!data) return <NotFound />;
  return (
    <>
      <Seo
        title={data.title}
        description={truncate(data.intro) || `משחק של לאון לדרמן${data.event ? ` — ${data.event}` : ''}`}
        type="article"
      />
      <GameView g={data} />
    </>
  );
}
