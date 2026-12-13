import { Link, useParams } from 'react-router-dom';
import { Seo, truncate } from '../../components/Seo';
import { DateText, ErrorNote, Loading } from '../../components/ui';
import { Img } from '../../components/Img';
import { RichText } from '../../components/RichText';
import { ShareLink } from '../../components/ShareLink';
import { getPublished } from '../../lib/content';
import { publicFileUrl } from '../../lib/firebase';
import { useAsync } from '../../lib/useAsync';
import type { Tribute } from '../../lib/types';
import NotFound from './NotFound';
import { ContributionForm } from '../../components/ContributionForm';
import { listComments } from '../../lib/submit';
import type { TributeComment } from '../../lib/types';

function Comments({ target, title }: { target: string; title: string }) {
  const { data } = useAsync<TributeComment[]>(() => listComments(target).catch(() => []), [target]);
  const comments = data || [];
  return (
    <section className="container narrow comments" aria-labelledby="comments-title">
      <h2 id="comments-title">תגובות{comments.length ? ` (${comments.length})` : ''}</h2>
      {comments.length > 0 && (
        <ol className="comment-list">
          {comments.map((c) => (
            <li key={c.id} className="comment">
              <p className="comment-author">
                <strong>{c.name}</strong>
                {c.relation && <span className="muted"> · {c.relation}</span>}
              </p>
              <RichText text={c.body} />
            </li>
          ))}
        </ol>
      )}
      <details className="comment-compose">
        <summary className="btn btn-ghost btn-sm">הוספת תגובה</summary>
        <ContributionForm mode="comment" target={target} targetTitle={title} />
      </details>
    </section>
  );
}

const LABELS = { eulogies: 'הספדים', letters: 'מכתבים' } as const;

export function TributeView({ t, kind, admin }: { t: Tribute; kind: 'eulogies' | 'letters'; admin?: boolean }) {
  return (
    <article className="content-article tribute-article">
      <header className="article-header">
        <div className="container narrow">
          <p className="kicker">
            <Link to="/memorial">לזכרו של לאון</Link> · <Link to={`/memorial#${kind}`}>{LABELS[kind]}</Link>
          </p>
          <h1>{t.title}</h1>
          {(t.author || t.date) && (
            <p className="byline">
              {t.author && <span>{t.author}</span>}
              {t.author && t.date && ' · '}
              <DateText iso={t.date} />
            </p>
          )}
        </div>
      </header>
      <div className="container narrow">
        {t.image?.path && <Img image={t.image} className="article-image" showCaption admin={admin} loading="eager" />}
        <RichText text={t.body} className="tribute-body" />
        {!admin && <ShareLink title={t.title} />}
      </div>
    </article>
  );
}

export default function TributePage({ kind }: { kind: 'eulogies' | 'letters' }) {
  const { id = '' } = useParams();
  const { data, error, loading } = useAsync(() => getPublished<Tribute>(kind, id), [kind, id]);
  if (loading) return <Loading />;
  if (error) return <ErrorNote error={error} />;
  if (!data) return <NotFound />;
  const prefix = kind === 'eulogies' ? 'הספד' : 'מכתב';
  return (
    <>
      <Seo
        title={`${data.title}${data.author ? ` — ${data.author}` : ''}`}
        description={truncate(data.body) || `${prefix} לזכרו של לאון לדרמן`}
        image={data.image?.path ? publicFileUrl(data.image.path) : undefined}
        type="article"
      />
      <TributeView t={data} kind={kind} />
      <Comments target={`${kind}/${data.id}`} title={data.title} />
    </>
  );
}
