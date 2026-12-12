import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, useParams } from 'react-router-dom';
import { Seo, truncate } from '../../components/Seo';
import { DateText, ErrorNote, Loading } from '../../components/ui';
import { Img } from '../../components/Img';
import { RichText } from '../../components/RichText';
import { ShareLink } from '../../components/ShareLink';
import { getPublished } from '../../lib/content';
import { publicFileUrl } from '../../lib/firebase';
import { useAsync } from '../../lib/useAsync';
import NotFound from './NotFound';
const LABELS = { eulogies: 'הספדים', letters: 'מכתבים' };
export function TributeView({ t, kind, admin }) {
    return (_jsxs("article", { className: "content-article tribute-article", children: [_jsx("header", { className: "article-header", children: _jsxs("div", { className: "container narrow", children: [_jsxs("p", { className: "kicker", children: [_jsx(Link, { to: "/memorial", children: "\u05DC\u05D6\u05DB\u05E8\u05D5 \u05E9\u05DC \u05DC\u05D0\u05D5\u05DF" }), " \u00B7 ", _jsx(Link, { to: `/memorial#${kind}`, children: LABELS[kind] })] }), _jsx("h1", { children: t.title }), (t.author || t.date) && (_jsxs("p", { className: "byline", children: [t.author && _jsx("span", { children: t.author }), t.author && t.date && ' · ', _jsx(DateText, { iso: t.date })] }))] }) }), _jsxs("div", { className: "container narrow", children: [t.image?.path && _jsx(Img, { image: t.image, className: "article-image", showCaption: true, admin: admin, loading: "eager" }), _jsx(RichText, { text: t.body, className: "tribute-body" }), !admin && _jsx(ShareLink, { title: t.title })] })] }));
}
export default function TributePage({ kind }) {
    const { id = '' } = useParams();
    const { data, error, loading } = useAsync(() => getPublished(kind, id), [kind, id]);
    if (loading)
        return _jsx(Loading, {});
    if (error)
        return _jsx(ErrorNote, { error: error });
    if (!data)
        return _jsx(NotFound, {});
    const prefix = kind === 'eulogies' ? 'הספד' : 'מכתב';
    return (_jsxs(_Fragment, { children: [_jsx(Seo, { title: `${data.title}${data.author ? ` — ${data.author}` : ''}`, description: truncate(data.body) || `${prefix} לזכרו של לאון לדרמן`, image: data.image?.path ? publicFileUrl(data.image.path) : undefined, type: "article" }), _jsx(TributeView, { t: data, kind: kind })] }));
}
