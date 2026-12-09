import { Seo } from '../../components/Seo';
import { ActivityCard, EmptyState, ErrorNote, Loading, PageHeader } from '../../components/ui';
import { groupActivities, listPublished } from '../../lib/content';
import { useAsync } from '../../lib/useAsync';
import type { Activity } from '../../lib/types';

function Group({ id, title, items }: { id: string; title: string; items: Activity[] }) {
  if (!items.length) return null;
  return (
    <section className="activity-group" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <div className="card-grid">
        {items.map((a) => (
          <ActivityCard key={a.id} a={a} />
        ))}
      </div>
    </section>
  );
}

export default function Activities() {
  const { data, error, loading } = useAsync(() => listPublished<Activity>('activities').then((l) => groupActivities(l)), []);
  const total = data ? data.upcoming.length + data.ongoing.length + data.past.length : 0;

  return (
    <>
      <Seo title="פעילות העמותה" description="פעילויות השחמט של עמותת לאון לדרמן לקידום השחמט." />
      <PageHeader title="פעילות העמותה" />
      <div className="container">
        {loading ? (
          <Loading />
        ) : error ? (
          <ErrorNote error={error} />
        ) : total === 0 ? (
          <EmptyState>פעילויות יפורסמו כאן בקרוב.</EmptyState>
        ) : (
          <>
            <Group id="upcoming" title="פעילויות קרובות" items={data!.upcoming} />
            <Group id="ongoing" title="פעילויות שוטפות" items={data!.ongoing} />
            <Group id="past" title="פעילויות קודמות" items={data!.past} />
          </>
        )}
      </div>
    </>
  );
}
