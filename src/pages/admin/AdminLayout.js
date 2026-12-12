import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from '../../lib/auth';
import { Seo } from '../../components/Seo';
import { Loading } from '../../components/ui';
import { LogoMark } from '../../components/Logo';
import { KINDS } from '../../lib/schemas';
import { useEmulators } from '../../lib/firebase';
function Login() {
    const { signIn } = useAuth();
    const [err, setErr] = useState('');
    return (_jsxs("div", { className: "admin-gate", children: [_jsx(LogoMark, { size: 56 }), _jsx("h1", { children: "\u05DB\u05E0\u05D9\u05E1\u05D4 \u05DC\u05DE\u05DE\u05E9\u05E7 \u05D4\u05E0\u05D9\u05D4\u05D5\u05DC" }), _jsx("p", { children: "\u05D4\u05DB\u05E0\u05D9\u05E1\u05D4 \u05DE\u05D9\u05D5\u05E2\u05D3\u05EA \u05DC\u05DE\u05E0\u05D4\u05DC\u05D9 \u05D4\u05D0\u05EA\u05E8 \u05D1\u05DC\u05D1\u05D3, \u05D1\u05D0\u05DE\u05E6\u05E2\u05D5\u05EA \u05D7\u05E9\u05D1\u05D5\u05DF Google." }), _jsx("button", { type: "button", className: "btn btn-primary", onClick: () => signIn().catch((e) => {
                    if (e?.code !== 'auth/popup-closed-by-user' && e?.code !== 'auth/cancelled-popup-request')
                        setErr('ההתחברות נכשלה. נסו שוב.');
                }), children: "\u05D4\u05EA\u05D7\u05D1\u05E8\u05D5\u05EA \u05E2\u05DD Google" }), err && (_jsx("p", { className: "error-note", role: "alert", children: err })), _jsx("p", { children: _jsx(Link, { to: "/", children: "\u05D7\u05D6\u05E8\u05D4 \u05DC\u05D0\u05EA\u05E8" }) })] }));
}
function NotAuthorized() {
    const { user, signOut, refresh } = useAuth();
    const [checking, setChecking] = useState(false);
    return (_jsxs("div", { className: "admin-gate", children: [_jsx("h1", { children: "\u05D0\u05D9\u05DF \u05D4\u05E8\u05E9\u05D0\u05EA \u05E0\u05D9\u05D4\u05D5\u05DC" }), _jsxs("p", { children: ["\u05D4\u05EA\u05D7\u05D1\u05E8\u05EA \u05DB\u05BE", _jsx("bdi", { dir: "ltr", children: user?.email }), ", \u05D0\u05DA \u05DC\u05D7\u05E9\u05D1\u05D5\u05DF \u05D6\u05D4 \u05D0\u05D9\u05DF \u05D4\u05E8\u05E9\u05D0\u05EA \u05E0\u05D9\u05D4\u05D5\u05DC."] }), _jsx("p", { className: "muted", children: "\u05D0\u05DD \u05D4\u05D5\u05D2\u05D3\u05E8\u05D4 \u05E2\u05D1\u05D5\u05E8\u05DA \u05D4\u05E8\u05E9\u05D0\u05D4 \u05D6\u05D4 \u05E2\u05EA\u05D4 (\u05D1\u05D0\u05DE\u05E6\u05E2\u05D5\u05EA \u05E1\u05E7\u05E8\u05D9\u05E4\u05D8 \u05D4\u05D4\u05E7\u05DE\u05D4), \u05DC\u05D7\u05E6\u05D5 \u05E2\u05DC \"\u05D1\u05D3\u05D9\u05E7\u05D4 \u05D7\u05D5\u05D6\u05E8\u05EA\"." }), _jsxs("div", { className: "row-actions", children: [_jsx("button", { type: "button", className: "btn btn-primary", disabled: checking, onClick: async () => {
                            setChecking(true);
                            await refresh();
                            setChecking(false);
                        }, children: "\u05D1\u05D3\u05D9\u05E7\u05D4 \u05D7\u05D5\u05D6\u05E8\u05EA" }), _jsx("button", { type: "button", className: "btn btn-ghost", onClick: signOut, children: "\u05D4\u05EA\u05E0\u05EA\u05E7\u05D5\u05EA" })] }), _jsx("p", { children: _jsx(Link, { to: "/", children: "\u05D7\u05D6\u05E8\u05D4 \u05DC\u05D0\u05EA\u05E8" }) })] }));
}
export default function AdminRoot() {
    return (_jsx(AuthProvider, { children: _jsx(AdminLayout, {}) }));
}
function AdminLayout() {
    const { user, isAdmin, loading, signOut } = useAuth();
    return (_jsxs("div", { className: "admin", children: [_jsx(Seo, { title: "\u05DE\u05DE\u05E9\u05E7 \u05E0\u05D9\u05D4\u05D5\u05DC", noindex: true }), _jsx("a", { href: "#admin-main", className: "skip-link", children: "\u05D3\u05DC\u05D2 \u05DC\u05EA\u05D5\u05DB\u05DF \u05D4\u05E8\u05D0\u05E9\u05D9" }), loading ? (_jsx(Loading, {})) : !user ? (_jsx(Login, {})) : !isAdmin ? (_jsx(NotAuthorized, {})) : (_jsxs("div", { className: "admin-shell", children: [_jsxs("header", { className: "admin-header", children: [_jsxs(Link, { to: "/admin", className: "brand", children: [_jsx(LogoMark, { size: 32 }), _jsx("span", { children: "\u05E0\u05D9\u05D4\u05D5\u05DC \u05D4\u05D0\u05EA\u05E8" })] }), useEmulators && _jsx("span", { className: "badge badge-warn", children: "\u05E1\u05D1\u05D9\u05D1\u05EA \u05D0\u05DE\u05D5\u05DC\u05D8\u05D5\u05E8 \u05DE\u05E7\u05D5\u05DE\u05D9\u05EA" }), _jsxs("div", { className: "admin-user", children: [_jsx("bdi", { dir: "ltr", children: user.email }), _jsx(Link, { to: "/", target: "_blank", rel: "noopener", children: "\u05E6\u05E4\u05D9\u05D9\u05D4 \u05D1\u05D0\u05EA\u05E8" }), _jsx("button", { type: "button", className: "btn btn-ghost btn-sm", onClick: signOut, children: "\u05D4\u05EA\u05E0\u05EA\u05E7\u05D5\u05EA" })] })] }), _jsxs("div", { className: "admin-body", children: [_jsx("nav", { className: "admin-nav", "aria-label": "\u05E0\u05D9\u05D5\u05D5\u05D8 \u05E0\u05D9\u05D4\u05D5\u05DC", children: _jsxs("ul", { children: [_jsx("li", { children: _jsx(NavLink, { to: "/admin", end: true, children: "\u05E1\u05E7\u05D9\u05E8\u05D4" }) }), _jsx("li", { className: "admin-nav-group", children: "\u05E2\u05DE\u05D5\u05D3\u05D9 \u05D4\u05D0\u05EA\u05E8" }), _jsx("li", { children: _jsx(NavLink, { to: "/admin/pages/home", children: "\u05D3\u05E3 \u05D4\u05D1\u05D9\u05EA" }) }), _jsx("li", { children: _jsx(NavLink, { to: "/admin/pages/memorial", children: "\u05DC\u05D6\u05DB\u05E8\u05D5 \u05E9\u05DC \u05DC\u05D0\u05D5\u05DF" }) }), _jsx("li", { children: _jsx(NavLink, { to: "/admin/pages/about", children: "\u05D0\u05D5\u05D3\u05D5\u05EA" }) }), _jsx("li", { className: "admin-nav-group", children: "\u05EA\u05D5\u05DB\u05DF" }), Object.values(KINDS).map((k) => (_jsx("li", { children: _jsx(NavLink, { to: `/admin/${k.kind}`, children: k.label }) }, k.kind)))] }) }), _jsx("main", { id: "admin-main", className: "admin-main", tabIndex: -1, children: _jsx(Outlet, {}) })] })] }))] }));
}
