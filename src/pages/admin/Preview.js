import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ActivityView } from '../public/ActivityPage';
import { AnnouncementView } from '../public/AnnouncementPage';
import { TributeView } from '../public/TributePage';
import { MemorialIntro } from '../public/Memorial';
import { AboutView } from '../public/About';
import { Img } from '../../components/Img';
import { RichText } from '../../components/RichText';
import { SITE_NAME } from '../../lib/site';
import { OpeningView } from '../public/Openings';
import { GameView } from '../public/Games';
export function Preview({ kind, id, data }) {
    const d = { id, status: 'draft', ...data };
    switch (kind) {
        case 'activities':
            return _jsx(ActivityView, { a: d, admin: true });
        case 'announcements':
            return _jsx(AnnouncementView, { n: d, admin: true });
        case 'eulogies':
        case 'letters':
            return _jsx(TributeView, { t: d, kind: kind, admin: true });
        case 'openings':
            return _jsx(OpeningView, { o: d, headingLevel: 2 });
        case 'games':
            return _jsx(GameView, { g: d });
        case 'gallery': {
            const g = d;
            return (_jsx("div", { className: "container narrow", children: _jsxs("figure", { children: [_jsx(Img, { image: g.image, className: "article-image", admin: true }), g.caption && _jsx("figcaption", { children: g.caption })] }) }));
        }
        case 'pages':
            if (id === 'memorial')
                return _jsx(MemorialIntro, { page: d, admin: true });
            if (id === 'about')
                return _jsx(AboutView, { page: d, admin: true });
            return (_jsxs(_Fragment, { children: [_jsx("section", { className: "hero", children: _jsxs("div", { className: "container hero-inner", children: [_jsx("p", { className: "hero-title-preview", children: SITE_NAME }), data.intro && _jsx("p", { className: "hero-lead", children: data.intro })] }) }), _jsx("section", { className: "memorial-corner", children: _jsxs("div", { className: "container", children: [_jsx("p", { className: "kicker", children: "\u05E4\u05D9\u05E0\u05EA \u05D6\u05D9\u05DB\u05E8\u05D5\u05DF" }), _jsx(RichText, { text: data.memorialTeaser })] }) })] }));
    }
}
