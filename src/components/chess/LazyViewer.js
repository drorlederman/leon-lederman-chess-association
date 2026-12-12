import { jsx as _jsx } from "react/jsx-runtime";
import { lazy, Suspense } from 'react';
const GameViewer = lazy(() => import('./GameViewer'));
/** טוען את רכיב הלוח רק כשהוא מוצג בפועל */
export function LazyViewer(props) {
    return (_jsx(Suspense, { fallback: _jsx("div", { className: "viewer viewer-loading", "aria-busy": "true", children: _jsx("div", { className: "viewer-board board-skeleton" }) }), children: _jsx(GameViewer, { ...props }) }));
}
