import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Seo } from '../../components/Seo';
import { AnnouncementItem, EmptyState, ErrorNote, Loading, PageHeader } from '../../components/ui';
import { listAnnouncements } from '../../lib/content';
import { useAsync } from '../../lib/useAsync';
export default function Announcements() {
    const { data, error, loading } = useAsync(() => listAnnouncements(), []);
    return (_jsxs(_Fragment, { children: [_jsx(Seo, { title: "\u05D4\u05D5\u05D3\u05E2\u05D5\u05EA", description: "\u05D4\u05D5\u05D3\u05E2\u05D5\u05EA \u05D5\u05E2\u05D3\u05DB\u05D5\u05E0\u05D9\u05DD \u05DE\u05E2\u05DE\u05D5\u05EA\u05EA \u05DC\u05D0\u05D5\u05DF \u05DC\u05D3\u05E8\u05DE\u05DF \u05DC\u05E7\u05D9\u05D3\u05D5\u05DD \u05D4\u05E9\u05D7\u05DE\u05D8." }), _jsx(PageHeader, { title: "\u05D4\u05D5\u05D3\u05E2\u05D5\u05EA" }), _jsx("div", { className: "container narrow", children: loading ? (_jsx(Loading, {})) : error ? (_jsx(ErrorNote, { error: error })) : data.length ? (_jsx("div", { className: "list", children: data.map((n) => (_jsx(AnnouncementItem, { n: n, headingLevel: 2 }, n.id))) })) : (_jsx(EmptyState, { children: "\u05D0\u05D9\u05DF \u05D4\u05D5\u05D3\u05E2\u05D5\u05EA \u05DB\u05E8\u05D2\u05E2." })) })] }));
}
