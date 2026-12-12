import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { LogoMark } from './Logo';
import { NAV, SITE_NAME } from '../lib/site';
function ScrollManager() {
    const { pathname, hash } = useLocation();
    const first = useRef(true);
    useEffect(() => {
        if (hash) {
            const el = document.getElementById(decodeURIComponent(hash.slice(1)));
            if (el) {
                el.scrollIntoView();
                return;
            }
        }
        window.scrollTo(0, 0);
        // העברת מיקוד לתוכן הראשי בניווט פנימי, לטובת קוראי מסך ומקלדת
        if (!first.current)
            document.getElementById('main')?.focus({ preventScroll: true });
        first.current = false;
    }, [pathname, hash]);
    return null;
}
export function Layout() {
    const [open, setOpen] = useState(false);
    const { pathname } = useLocation();
    useEffect(() => setOpen(false), [pathname]);
    return (_jsxs(_Fragment, { children: [_jsx("a", { href: "#main", className: "skip-link", children: "\u05D3\u05DC\u05D2 \u05DC\u05EA\u05D5\u05DB\u05DF \u05D4\u05E8\u05D0\u05E9\u05D9" }), _jsx(ScrollManager, {}), _jsx("header", { className: "site-header", children: _jsxs("div", { className: "container header-inner", children: [_jsxs(Link, { to: "/", className: "brand", children: [_jsx(LogoMark, {}), _jsx("span", { className: "brand-text", children: SITE_NAME })] }), _jsxs("button", { type: "button", className: "menu-toggle", "aria-expanded": open, "aria-controls": "main-nav", onClick: () => setOpen((v) => !v), children: [_jsx("span", { className: "menu-icon", "aria-hidden": "true" }), _jsx("span", { children: open ? 'סגירת תפריט' : 'תפריט' })] }), _jsx("nav", { id: "main-nav", "aria-label": "\u05E0\u05D9\u05D5\u05D5\u05D8 \u05E8\u05D0\u05E9\u05D9", className: open ? 'open' : '', children: _jsx("ul", { children: NAV.map((item) => (_jsx("li", { children: _jsx(NavLink, { to: item.to, end: item.end, className: item.to === '/memorial' ? 'nav-memorial' : undefined, children: item.label }) }, item.to))) }) })] }) }), _jsx("main", { id: "main", tabIndex: -1, children: _jsx(Outlet, {}) }), _jsx("footer", { className: "site-footer", children: _jsxs("div", { className: "container footer-inner", children: [_jsxs("div", { className: "footer-brand", children: [_jsx(LogoMark, { size: 32 }), _jsx("span", { children: SITE_NAME })] }), _jsx("nav", { "aria-label": "\u05E0\u05D9\u05D5\u05D5\u05D8 \u05EA\u05D7\u05EA\u05D5\u05DF", children: _jsx("ul", { children: NAV.slice(1).map((item) => (_jsx("li", { children: _jsx(Link, { to: item.to, children: item.label }) }, item.to))) }) }), _jsx("p", { className: "footer-admin", children: _jsx(Link, { to: "/admin", children: "\u05DB\u05E0\u05D9\u05E1\u05EA \u05DE\u05E0\u05D4\u05DC\u05D9\u05DD" }) })] }) })] }));
}
