import { Img } from './Img';
import { galleryTimeline } from '../lib/content';
import { formatDate } from '../lib/dates';
import { publicFileUrl } from '../lib/firebase';
import type { GalleryItem } from '../lib/types';

const yearId = (y: number | null) => (y === null ? 'year-undated' : `year-${y}`);
const yearLabel = (y: number | null, approx: boolean) => (y === null ? 'ללא תאריך' : approx ? `בערך ${y}` : String(y));

/** גלריה כציר זמן אנכי: קבוצה לכל שנה, מהמוקדם למאוחר; תמונות ללא שנה בסוף */
export function GalleryTimeline({ items }: { items: GalleryItem[] }) {
  const groups = galleryTimeline(items);
  const dated = groups.filter((g) => g.year !== null);
  return (
    <>
      {dated.length > 1 && (
        <nav aria-label="מעבר לשנה בגלריה" className="timeline-years">
          <ul>
            {groups.map((g) => (
              <li key={yearId(g.year)}>
                <a href={`#${yearId(g.year)}`}>{g.year ?? 'ללא תאריך'}</a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <ol className="timeline">
        {groups.map((group) => (
          <li key={yearId(group.year)} id={yearId(group.year)} className="timeline-group" aria-labelledby={`${yearId(group.year)}-h`}>
            <h3 id={`${yearId(group.year)}-h`} className="timeline-year">
              <span className="timeline-dot" aria-hidden="true" />
              {yearLabel(group.year, group.approx)}
              <span className="timeline-count"> · {group.items.length === 1 ? 'תמונה אחת' : `${group.items.length} תמונות`}</span>
            </h3>
            <ul className="gallery-grid">
              {group.items.map((g) => (
                <li key={g.id}>
                  <figure>
                    <a href={publicFileUrl(g.image!.path)} target="_blank" rel="noopener noreferrer" className="gallery-link">
                      <Img image={g.image} className="gallery-img" />
                      <span className="visually-hidden"> — פתיחת התמונה בגודל מלא בחלון חדש</span>
                    </a>
                    {(g.caption || g.date) && (
                      <figcaption>
                        {g.caption}
                        {g.date && <span className="meta"> · {formatDate(g.date)}</span>}
                      </figcaption>
                    )}
                  </figure>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </>
  );
}
