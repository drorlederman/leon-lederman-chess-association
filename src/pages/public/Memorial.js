import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Seo, truncate } from '../../components/Seo';
import { EmptyState, ErrorNote, Loading, TributeItem } from '../../components/ui';
import { Img } from '../../components/Img';
import { RichText } from '../../components/RichText';
import { getPublished, listPublished, sortGallery, sortTributes } from '../../lib/content';
import { publicFileUrl } from '../../lib/firebase';
import { useAsync } from '../../lib/useAsync';
import { Link } from 'react-router-dom';
import { GameRow, sortGames } from './Games';
async function loadMemorial() {
    const [page, eulogies, letters, gallery, games] = await Promise.all([
        getPublished('pages', 'memorial'),
        listPublished('eulogies'),
        listPublished('letters'),
        listPublished('gallery'),
        listPublished('games').catch(() => []),
    ]);
    const sorted = sortGames(games);
    const featured = sorted.filter((g) => g.featured);
    return {
        page,
        eulogies: sortTributes(eulogies),
        letters: sortTributes(letters),
        gallery: sortGallery(gallery),
        games: (featured.length ? featured : sorted).slice(0, 6),
        gamesTotal: games.length,
    };
}
export function MemorialIntro({ page, admin }) {
    return (_jsx("header", { className: "memorial-hero", children: _jsxs("div", { className: "container memorial-hero-inner", children: [page?.image?.path && (_jsx(Img, { image: page.image, className: "memorial-portrait", showCaption: true, admin: admin, loading: "eager" })), _jsxs("div", { className: "memorial-hero-text", children: [_jsx("h1", { children: "\u05DC\u05D6\u05DB\u05E8\u05D5 \u05E9\u05DC \u05DC\u05D0\u05D5\u05DF \u05DC\u05D3\u05E8\u05DE\u05DF" }), page?.lifeStory ? (_jsx("section", { "aria-label": "\u05E1\u05D9\u05E4\u05D5\u05E8 \u05D7\u05D9\u05D9\u05D5", children: _jsx(RichText, { text: page.lifeStory, className: "memorial-story" }) })) : null] })] }) }));
}
export default function Memorial() {
    const { data, error, loading } = useAsync(loadMemorial, []);
    const image = data?.page?.image?.path ? publicFileUrl(data.page.image.path) : undefined;
    return (_jsxs(_Fragment, { children: [_jsx(Seo, { title: "\u05DC\u05D6\u05DB\u05E8\u05D5 \u05E9\u05DC \u05DC\u05D0\u05D5\u05DF", description: truncate(data?.page?.lifeStory), image: image }), loading ? (_jsx(Loading, {})) : error ? (_jsx(ErrorNote, { error: error })) : (_jsxs(_Fragment, { children: [_jsx(MemorialIntro, { page: data.page }), _jsxs("div", { className: "container memorial-sections", children: [_jsxs("nav", { className: "memorial-toc", "aria-label": "\u05DE\u05D3\u05D5\u05E8\u05D9 \u05E2\u05DE\u05D5\u05D3 \u05D4\u05D6\u05D9\u05DB\u05E8\u05D5\u05DF", children: [_jsx("a", { href: "#eulogies", children: "\u05D4\u05E1\u05E4\u05D3\u05D9\u05DD" }), _jsx("a", { href: "#letters", children: "\u05DE\u05DB\u05EA\u05D1\u05D9\u05DD" }), _jsx("a", { href: "#games", children: "\u05D4\u05DE\u05E9\u05D7\u05E7\u05D9\u05DD \u05E9\u05DC \u05DC\u05D0\u05D5\u05DF" }), _jsx("a", { href: "#gallery", children: "\u05D2\u05DC\u05E8\u05D9\u05D9\u05EA \u05EA\u05DE\u05D5\u05E0\u05D5\u05EA" })] }), _jsxs("section", { id: "eulogies", "aria-labelledby": "eulogies-title", className: "memorial-section", children: [_jsx("h2", { id: "eulogies-title", children: "\u05D4\u05E1\u05E4\u05D3\u05D9\u05DD" }), data.eulogies.length ? (_jsx("ul", { className: "tribute-list", children: data.eulogies.map((t) => (_jsx(TributeItem, { t: t, base: "eulogies" }, t.id))) })) : (_jsx(EmptyState, { children: "\u05E2\u05D3\u05D9\u05D9\u05DF \u05DC\u05D0 \u05E4\u05D5\u05E8\u05E1\u05DE\u05D5 \u05D4\u05E1\u05E4\u05D3\u05D9\u05DD." }))] }), _jsxs("section", { id: "letters", "aria-labelledby": "letters-title", className: "memorial-section", children: [_jsx("h2", { id: "letters-title", children: "\u05DE\u05DB\u05EA\u05D1\u05D9\u05DD" }), data.letters.length ? (_jsx("ul", { className: "tribute-list", children: data.letters.map((t) => (_jsx(TributeItem, { t: t, base: "letters" }, t.id))) })) : (_jsx(EmptyState, { children: "\u05E2\u05D3\u05D9\u05D9\u05DF \u05DC\u05D0 \u05E4\u05D5\u05E8\u05E1\u05DE\u05D5 \u05DE\u05DB\u05EA\u05D1\u05D9\u05DD." }))] }), _jsxs("section", { id: "games", "aria-labelledby": "games-title", className: "memorial-section games-section", children: [_jsx("h2", { id: "games-title", children: "\u05D4\u05DE\u05E9\u05D7\u05E7\u05D9\u05DD \u05E9\u05DC \u05DC\u05D0\u05D5\u05DF" }), data.games.length ? (_jsxs(_Fragment, { children: [_jsx("ul", { className: "tribute-list", children: data.games.map((g) => (_jsx(GameRow, { g: g }, g.id))) }), _jsx("p", { children: _jsxs(Link, { to: "/memorial/games", className: "btn btn-wood", children: ["\u05DC\u05DB\u05DC \u05D4\u05DE\u05E9\u05D7\u05E7\u05D9\u05DD", data.gamesTotal > data.games.length ? ` (${data.gamesTotal})` : ''] }) })] })) : (_jsx(EmptyState, { children: "\u05D4\u05DE\u05E9\u05D7\u05E7\u05D9\u05DD \u05E9\u05DC \u05DC\u05D0\u05D5\u05DF \u05D9\u05EA\u05D5\u05D5\u05E1\u05E4\u05D5 \u05DB\u05D0\u05DF \u05D1\u05E7\u05E8\u05D5\u05D1." }))] }), _jsxs("section", { id: "gallery", "aria-labelledby": "gallery-title", className: "memorial-section", children: [_jsx("h2", { id: "gallery-title", children: "\u05D2\u05DC\u05E8\u05D9\u05D9\u05EA \u05EA\u05DE\u05D5\u05E0\u05D5\u05EA" }), data.gallery.length ? (_jsx("ul", { className: "gallery-grid", children: data.gallery.map((g) => (_jsx("li", { children: _jsxs("figure", { children: [_jsxs("a", { href: publicFileUrl(g.image.path), target: "_blank", rel: "noopener noreferrer", className: "gallery-link", children: [_jsx(Img, { image: g.image, className: "gallery-img" }), _jsx("span", { className: "visually-hidden", children: " \u2014 \u05E4\u05EA\u05D9\u05D7\u05EA \u05D4\u05EA\u05DE\u05D5\u05E0\u05D4 \u05D1\u05D2\u05D5\u05D3\u05DC \u05DE\u05DC\u05D0 \u05D1\u05D7\u05DC\u05D5\u05DF \u05D7\u05D3\u05E9" })] }), (g.caption || g.date) && (_jsxs("figcaption", { children: [g.caption, g.date && (_jsxs("span", { className: "meta", children: [' ', _jsx("bdi", { children: g.date.slice(0, 4) })] }))] }))] }) }, g.id))) })) : (_jsx(EmptyState, { children: "\u05EA\u05DE\u05D5\u05E0\u05D5\u05EA \u05D9\u05EA\u05D5\u05D5\u05E1\u05E4\u05D5 \u05DC\u05D2\u05DC\u05E8\u05D9\u05D4 \u05D1\u05D4\u05DE\u05E9\u05DA." }))] })] })] }))] }));
}
