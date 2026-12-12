import { lazy, Suspense, type ComponentProps } from 'react';

const GameViewer = lazy(() => import('./GameViewer'));

/** טוען את רכיב הלוח רק כשהוא מוצג בפועל */
export function LazyViewer(props: ComponentProps<typeof GameViewer>) {
  return (
    <Suspense
      fallback={
        <div className="viewer viewer-loading" aria-busy="true">
          <div className="viewer-board board-skeleton" />
        </div>
      }
    >
      <GameViewer {...props} />
    </Suspense>
  );
}
