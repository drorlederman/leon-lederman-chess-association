import { Seo, truncate } from '../../components/Seo';
import { EmptyState, ErrorNote, Loading, PageHeader } from '../../components/ui';
import { Img } from '../../components/Img';
import { RichText } from '../../components/RichText';
import { getPublished } from '../../lib/content';
import { useAsync } from '../../lib/useAsync';
import type { AboutPage } from '../../lib/types';

export function AboutView({ page, admin }: { page: AboutPage | null; admin?: boolean }) {
  const hasContact = !!(page?.contactEmail || page?.contactPhone || page?.contactAddress || page?.contactNote);
  return (
    <>
      <PageHeader title="אודות העמותה" />
      <div className="container narrow">
        {page?.image?.path && <Img image={page.image} className="article-image" showCaption admin={admin} />}
        {page?.body ? <RichText text={page.body} /> : <EmptyState>מידע על העמותה יתווסף בקרוב.</EmptyState>}
        {hasContact && (
          <section className="contact-box" aria-labelledby="contact-title">
            <h2 id="contact-title">יצירת קשר</h2>
            <dl className="details">
              {page!.contactEmail && (
                <div>
                  <dt>דוא״ל</dt>
                  <dd>
                    <a href={`mailto:${page!.contactEmail}`} dir="ltr" className="ltr-inline">
                      {page!.contactEmail}
                    </a>
                  </dd>
                </div>
              )}
              {page!.contactPhone && (
                <div>
                  <dt>טלפון</dt>
                  <dd>
                    <a href={`tel:${page!.contactPhone.replace(/[^\d+]/g, '')}`} dir="ltr" className="ltr-inline">
                      {page!.contactPhone}
                    </a>
                  </dd>
                </div>
              )}
              {page!.contactAddress && (
                <div>
                  <dt>כתובת</dt>
                  <dd>{page!.contactAddress}</dd>
                </div>
              )}
            </dl>
            <RichText text={page!.contactNote} />
          </section>
        )}
      </div>
    </>
  );
}

export default function About() {
  const { data, error, loading } = useAsync(() => getPublished<AboutPage>('pages', 'about'), []);
  return (
    <>
      <Seo title="אודות העמותה" description={truncate(data?.body)} />
      {loading ? <Loading /> : error ? <ErrorNote error={error} /> : <AboutView page={data ?? null} />}
    </>
  );
}
