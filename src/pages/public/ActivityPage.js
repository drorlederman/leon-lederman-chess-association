import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, useParams } from 'react-router-dom';
import { Seo, truncate } from '../../components/Seo';
import { DateText, ErrorNote, Loading } from '../../components/ui';
import { Img } from '../../components/Img';
import { RichText } from '../../components/RichText';
import { getPublished } from '../../lib/content';
import { publicFileUrl } from '../../lib/firebase';
import { useAsync } from '../../lib/useAsync';
import { todayIso } from '../../lib/dates';
import NotFound from './NotFound';
export function ActivityView({ a, admin }) {
    const isPast = a.startDate && (a.endDate || a.startDate) < todayIso();
    return (_jsxs("article", { className: "content-article", children: [_jsx("header", { className: "article-header", children: _jsxs("div", { className: "container narrow", children: [_jsxs("p", { className: "kicker", children: [_jsx(Link, { to: "/activities", children: "\u05E4\u05E2\u05D9\u05DC\u05D5\u05EA \u05D4\u05E2\u05DE\u05D5\u05EA\u05D4" }), isPast && ' · פעילות קודמת'] }), _jsx("h1", { children: a.title }), a.summary && _jsx("p", { className: "lead", children: a.summary })] }) }), _jsxs("div", { className: "container narrow", children: [(a.startDate || a.time || a.location || a.linkUrl) && (_jsxs("dl", { className: "details", children: [a.startDate && (_jsxs("div", { children: [_jsx("dt", { children: "\u05EA\u05D0\u05E8\u05D9\u05DA" }), _jsx("dd", { children: _jsx(DateText, { iso: a.startDate, end: a.endDate }) })] })), a.time && (_jsxs("div", { children: [_jsx("dt", { children: "\u05E9\u05E2\u05D4" }), _jsx("dd", { children: _jsx("bdi", { children: a.time }) })] })), a.location && (_jsxs("div", { children: [_jsx("dt", { children: "\u05DE\u05E7\u05D5\u05DD" }), _jsx("dd", { children: a.location })] })), a.linkUrl && (_jsxs("div", { className: "details-action", children: [_jsx("dt", { className: "visually-hidden", children: "\u05E7\u05D9\u05E9\u05D5\u05E8" }), _jsx("dd", { children: _jsxs("a", { href: a.linkUrl, className: "btn btn-primary", target: "_blank", rel: "noopener noreferrer", children: [a.linkLabel || 'להרשמה ולפרטים', _jsx("span", { className: "visually-hidden", children: " (\u05D9\u05D9\u05E4\u05EA\u05D7 \u05D1\u05D7\u05DC\u05D5\u05DF \u05D7\u05D3\u05E9)" })] }) })] }))] })), a.image?.path && _jsx(Img, { image: a.image, className: "article-image", showCaption: true, admin: admin, loading: "eager" }), _jsx(RichText, { text: a.body })] })] }));
}
export default function ActivityPage() {
    const { id = '' } = useParams();
    const { data, error, loading } = useAsync(() => getPublished('activities', id), [id]);
    if (loading)
        return _jsx(Loading, {});
    if (error)
        return _jsx(ErrorNote, { error: error });
    if (!data)
        return _jsx(NotFound, {});
    return (_jsxs(_Fragment, { children: [_jsx(Seo, { title: data.title, description: truncate(data.summary || data.body), image: data.image?.path ? publicFileUrl(data.image.path) : undefined, type: "article" }), _jsx(ActivityView, { a: data })] }));
}
