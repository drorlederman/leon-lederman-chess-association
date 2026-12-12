import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LazyViewer } from '../../components/chess/LazyViewer';
import { parseLine } from '../../lib/chess';
import type { Opening } from '../../lib/types';
import { OpeningMeta } from './Openings';
import { Bidi } from '../../components/Bidi';

function pick(list: Opening[], exclude?: string): Opening {
  const pool = list.length > 1 ? list.filter((o) => o.id !== exclude) : list;
  return pool[Math.floor(Math.random() * pool.length)];
}

/** פתיחה אקראית בכל כניסה לדף הבית */
export function HomeOpening({ openings }: { openings: Opening[] }) {
  const [current, setCurrent] = useState(() => pick(openings));
  const line = parseLine(current.moves, current.moveNotes);
  return (
    <section className="home-opening" aria-labelledby="home-opening-title">
      <div className="container">
        <div className="section-head">
          <h2 id="home-opening-title">פתיחה בשחמט</h2>
          <Link to="/openings" className="more-link">
            לכל הפתיחות
          </Link>
        </div>
        <div className="home-opening-head">
          <div>
            <h3 className="home-opening-name">
              <Link to={`/openings/${current.id}`}>{current.title}</Link>
            </h3>
            <OpeningMeta o={current} />
            {current.summary && (
              <p className="home-opening-summary">
                <Bidi text={current.summary} />
              </p>
            )}
          </div>
          {openings.length > 1 && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCurrent((c) => pick(openings, c.id))}>
              פתיחה אחרת
            </button>
          )}
        </div>
        {!line.error && (
          <LazyViewer
            key={current.id}
            plies={line.plies}
            startFen={line.startFen}
            orientation={current.orientation}
            label={`לוח: ${current.title}`}
            compact
          />
        )}
        <p>
          <Link to={`/openings/${current.id}`} className="more-link">
            רעיונות, מלכודות ווריאנטים — בעמוד הפתיחה המלא
          </Link>
        </p>
      </div>
    </section>
  );
}
