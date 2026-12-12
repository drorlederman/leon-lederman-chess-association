import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Seo, truncate } from '../../components/Seo';
import { EmptyState, ErrorNote, Loading, PageHeader } from '../../components/ui';
import { Img } from '../../components/Img';
import { RichText } from '../../components/RichText';
import { getPublished } from '../../lib/content';
import { useAsync } from '../../lib/useAsync';
export function AboutView({ page, admin }) {
    const hasContact = !!(page?.contactEmail || page?.contactPhone || page?.contactAddress || page?.contactNote);
    return (_jsxs(_Fragment, { children: [_jsx(PageHeader, { title: "\u05D0\u05D5\u05D3\u05D5\u05EA \u05D4\u05E2\u05DE\u05D5\u05EA\u05D4" }), _jsxs("div", { className: "container narrow", children: [page?.image?.path && _jsx(Img, { image: page.image, className: "article-image", showCaption: true, admin: admin }), page?.body ? _jsx(RichText, { text: page.body }) : _jsx(EmptyState, { children: "\u05DE\u05D9\u05D3\u05E2 \u05E2\u05DC \u05D4\u05E2\u05DE\u05D5\u05EA\u05D4 \u05D9\u05EA\u05D5\u05D5\u05E1\u05E3 \u05D1\u05E7\u05E8\u05D5\u05D1." }), hasContact && (_jsxs("section", { className: "contact-box", "aria-labelledby": "contact-title", children: [_jsx("h2", { id: "contact-title", children: "\u05D9\u05E6\u05D9\u05E8\u05EA \u05E7\u05E9\u05E8" }), _jsxs("dl", { className: "details", children: [page.contactEmail && (_jsxs("div", { children: [_jsx("dt", { children: "\u05D3\u05D5\u05D0\u05F4\u05DC" }), _jsx("dd", { children: _jsx("a", { href: `mailto:${page.contactEmail}`, dir: "ltr", className: "ltr-inline", children: page.contactEmail }) })] })), page.contactPhone && (_jsxs("div", { children: [_jsx("dt", { children: "\u05D8\u05DC\u05E4\u05D5\u05DF" }), _jsx("dd", { children: _jsx("a", { href: `tel:${page.contactPhone.replace(/[^\d+]/g, '')}`, dir: "ltr", className: "ltr-inline", children: page.contactPhone }) })] })), page.contactAddress && (_jsxs("div", { children: [_jsx("dt", { children: "\u05DB\u05EA\u05D5\u05D1\u05EA" }), _jsx("dd", { children: page.contactAddress })] }))] }), _jsx(RichText, { text: page.contactNote })] }))] })] }));
}
export default function About() {
    const { data, error, loading } = useAsync(() => getPublished('pages', 'about'), []);
    return (_jsxs(_Fragment, { children: [_jsx(Seo, { title: "\u05D0\u05D5\u05D3\u05D5\u05EA \u05D4\u05E2\u05DE\u05D5\u05EA\u05D4", description: truncate(data?.body) }), loading ? _jsx(Loading, {}) : error ? _jsx(ErrorNote, { error: error }) : _jsx(AboutView, { page: data ?? null })] }));
}
