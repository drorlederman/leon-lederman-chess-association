import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link, useParams } from 'react-router-dom';
import { Seo, truncate } from '../../components/Seo';
import { DateText, ErrorNote, Loading } from '../../components/ui';
import { Img } from '../../components/Img';
import { RichText } from '../../components/RichText';
import { getPublished } from '../../lib/content';
import { publicFileUrl } from '../../lib/firebase';
import { useAsync } from '../../lib/useAsync';
import NotFound from './NotFound';
export function AnnouncementView({ n, admin }) {
    return (_jsxs("article", { className: "content-article", children: [_jsx("header", { className: "article-header", children: _jsxs("div", { className: "container narrow", children: [_jsxs("p", { className: "kicker", children: [_jsx(Link, { to: "/announcements", children: "\u05D4\u05D5\u05D3\u05E2\u05D5\u05EA" }), n.publishDate && (_jsxs(_Fragment, { children: [' · ', _jsx(DateText, { iso: n.publishDate })] }))] }), _jsx("h1", { children: n.title }), n.summary && _jsx("p", { className: "lead", children: n.summary })] }) }), _jsxs("div", { className: "container narrow", children: [n.image?.path && _jsx(Img, { image: n.image, className: "article-image", showCaption: true, admin: admin, loading: "eager" }), _jsx(RichText, { text: n.body })] })] }));
}
export default function AnnouncementPage() {
    const { id = '' } = useParams();
    const { data, error, loading } = useAsync(() => getPublished('announcements', id), [id]);
    if (loading)
        return _jsx(Loading, {});
    if (error)
        return _jsx(ErrorNote, { error: error });
    if (!data)
        return _jsx(NotFound, {});
    return (_jsxs(_Fragment, { children: [_jsx(Seo, { title: data.title, description: truncate(data.summary || data.body), image: data.image?.path ? publicFileUrl(data.image.path) : undefined, type: "article" }), _jsx(AnnouncementView, { n: data })] }));
}
