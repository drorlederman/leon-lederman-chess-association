import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link } from 'react-router-dom';
import { Seo, truncate } from '../../components/Seo';
import { ActivityCard, AnnouncementItem, EmptyState, ErrorNote, Loading } from '../../components/ui';
import { Img } from '../../components/Img';
import { RichText } from '../../components/RichText';
import { getPublished, groupActivities, listAnnouncements, listPublished } from '../../lib/content';
import { useAsync } from '../../lib/useAsync';
import { SITE_NAME } from '../../lib/site';
import { HomeOpening } from './HomeOpening';
async function loadHome() {
    const [home, memorial, activities, announcements, openings] = await Promise.all([
        getPublished('pages', 'home'),
        getPublished('pages', 'memorial'),
        listPublished('activities'),
        listAnnouncements(3),
        listPublished('openings').catch(() => []),
    ]);
    const { upcoming, ongoing } = groupActivities(activities);
    const current = [...upcoming, ...ongoing];
    const featured = current.filter((a) => a.featured);
    const highlights = (featured.length ? featured : current).slice(0, 3);
    return { home, memorial, highlights, announcements, openings };
}
export default function Home() {
    const { data, error, loading } = useAsync(loadHome, []);
    return (_jsxs(_Fragment, { children: [_jsx(Seo, { description: truncate(data?.home?.intro) }), _jsx("section", { className: "hero", "aria-labelledby": "hero-title", children: _jsxs("div", { className: "container hero-inner", children: [_jsx("h1", { id: "hero-title", children: SITE_NAME }), data?.home?.intro && _jsx("p", { className: "hero-lead", children: data.home.intro }), _jsxs("div", { className: "hero-actions", children: [_jsx(Link, { to: "/activities", className: "btn btn-primary", children: "\u05DC\u05E4\u05E2\u05D9\u05DC\u05D5\u05D9\u05D5\u05EA \u05D4\u05E9\u05D7\u05DE\u05D8 \u05E9\u05DC\u05E0\u05D5" }), _jsx(Link, { to: "/announcements", className: "btn btn-ghost", children: "\u05D4\u05D5\u05D3\u05E2\u05D5\u05EA \u05D0\u05D7\u05E8\u05D5\u05E0\u05D5\u05EA" })] })] }) }), _jsxs("div", { className: "container home-grid", children: [_jsxs("section", { className: "home-section", "aria-labelledby": "highlights-title", children: [_jsxs("div", { className: "section-head", children: [_jsx("h2", { id: "highlights-title", children: "\u05E4\u05E2\u05D9\u05DC\u05D5\u05D9\u05D5\u05EA \u05DE\u05D5\u05D1\u05D9\u05DC\u05D5\u05EA" }), _jsx(Link, { to: "/activities", className: "more-link", children: "\u05DC\u05DB\u05DC \u05D4\u05E4\u05E2\u05D9\u05DC\u05D5\u05D9\u05D5\u05EA" })] }), loading ? (_jsx(Loading, {})) : error ? (_jsx(ErrorNote, { error: error })) : data.highlights.length ? (_jsx("div", { className: "card-grid", children: data.highlights.map((a) => (_jsx(ActivityCard, { a: a }, a.id))) })) : (_jsx(EmptyState, { children: "\u05E4\u05E2\u05D9\u05DC\u05D5\u05D9\u05D5\u05EA \u05D7\u05D3\u05E9\u05D5\u05EA \u05D9\u05E4\u05D5\u05E8\u05E1\u05DE\u05D5 \u05DB\u05D0\u05DF \u05D1\u05E7\u05E8\u05D5\u05D1." }))] }), _jsxs("section", { className: "home-section", "aria-labelledby": "news-title", children: [_jsxs("div", { className: "section-head", children: [_jsx("h2", { id: "news-title", children: "\u05D4\u05D5\u05D3\u05E2\u05D5\u05EA \u05D0\u05D7\u05E8\u05D5\u05E0\u05D5\u05EA" }), _jsx(Link, { to: "/announcements", className: "more-link", children: "\u05DC\u05DB\u05DC \u05D4\u05D4\u05D5\u05D3\u05E2\u05D5\u05EA" })] }), loading ? (_jsx(Loading, {})) : error ? null : data.announcements.length ? (_jsx("div", { className: "list", children: data.announcements.map((n) => (_jsx(AnnouncementItem, { n: n }, n.id))) })) : (_jsx(EmptyState, { children: "\u05D0\u05D9\u05DF \u05D4\u05D5\u05D3\u05E2\u05D5\u05EA \u05D7\u05D3\u05E9\u05D5\u05EA \u05DB\u05E8\u05D2\u05E2." }))] })] }), data && data.openings.length > 0 && _jsx(HomeOpening, { openings: data.openings }), _jsx("section", { className: "memorial-corner", "aria-labelledby": "memorial-corner-title", children: _jsxs("div", { className: "container memorial-corner-inner", children: [data?.memorial?.image?.path && _jsx(Img, { image: data.memorial.image, className: "memorial-corner-img" }), _jsxs("div", { children: [_jsx("p", { className: "kicker", children: "\u05E4\u05D9\u05E0\u05EA \u05D6\u05D9\u05DB\u05E8\u05D5\u05DF" }), _jsx("h2", { id: "memorial-corner-title", children: "\u05DC\u05D6\u05DB\u05E8\u05D5 \u05E9\u05DC \u05DC\u05D0\u05D5\u05DF \u05DC\u05D3\u05E8\u05DE\u05DF" }), data?.home?.memorialTeaser && _jsx(RichText, { text: data.home.memorialTeaser }), _jsx(Link, { to: "/memorial", className: "btn btn-wood", children: "\u05DC\u05E2\u05DE\u05D5\u05D3 \u05D4\u05D6\u05D9\u05DB\u05E8\u05D5\u05DF \u05D4\u05DE\u05DC\u05D0" })] })] }) })] }));
}
