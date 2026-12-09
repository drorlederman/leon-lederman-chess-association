import { Seo } from '../../components/Seo';
import { AnnouncementItem, EmptyState, ErrorNote, Loading, PageHeader } from '../../components/ui';
import { listAnnouncements } from '../../lib/content';
import { useAsync } from '../../lib/useAsync';

export default function Announcements() {
  const { data, error, loading } = useAsync(() => listAnnouncements(), []);
  return (
    <>
      <Seo title="הודעות" description="הודעות ועדכונים מעמותת לאון לדרמן לקידום השחמט." />
      <PageHeader title="הודעות" />
      <div className="container narrow">
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorNote error={error} />
        ) : data!.length ? (
          <div className="list">
            {data!.map((n) => (
              <AnnouncementItem key={n.id} n={n} headingLevel={2} />
            ))}
          </div>
        ) : (
          <EmptyState>אין הודעות כרגע.</EmptyState>
        )}
      </div>
    </>
  );
}
