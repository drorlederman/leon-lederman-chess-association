import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Loading } from './components/ui';
import Home from './pages/public/Home';
import Activities from './pages/public/Activities';
import ActivityPage from './pages/public/ActivityPage';
import Announcements from './pages/public/Announcements';
import AnnouncementPage from './pages/public/AnnouncementPage';
import Memorial from './pages/public/Memorial';
import TributePage from './pages/public/TributePage';
import About from './pages/public/About';
import NotFound from './pages/public/NotFound';
import Openings, { OpeningPage } from './pages/public/Openings';
import Games, { GamePage } from './pages/public/Games';
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const ContentList = lazy(() => import('./pages/admin/ContentList'));
const ContentEditor = lazy(() => import('./pages/admin/ContentEditor'));
const GamesImport = lazy(() => import('./pages/admin/GamesImport'));
export default function App() {
    return (_jsx(BrowserRouter, { children: _jsx(Suspense, { fallback: _jsx(Loading, {}), children: _jsxs(Routes, { children: [_jsxs(Route, { element: _jsx(Layout, {}), children: [_jsx(Route, { index: true, element: _jsx(Home, {}) }), _jsx(Route, { path: "activities", element: _jsx(Activities, {}) }), _jsx(Route, { path: "activities/:id", element: _jsx(ActivityPage, {}) }), _jsx(Route, { path: "announcements", element: _jsx(Announcements, {}) }), _jsx(Route, { path: "announcements/:id", element: _jsx(AnnouncementPage, {}) }), _jsx(Route, { path: "openings", element: _jsx(Openings, {}) }), _jsx(Route, { path: "openings/:id", element: _jsx(OpeningPage, {}) }), _jsx(Route, { path: "memorial", element: _jsx(Memorial, {}) }), _jsx(Route, { path: "memorial/games", element: _jsx(Games, {}) }), _jsx(Route, { path: "memorial/games/:id", element: _jsx(GamePage, {}) }), _jsx(Route, { path: "memorial/eulogies/:id", element: _jsx(TributePage, { kind: "eulogies" }) }), _jsx(Route, { path: "memorial/letters/:id", element: _jsx(TributePage, { kind: "letters" }) }), _jsx(Route, { path: "about", element: _jsx(About, {}) }), _jsx(Route, { path: "*", element: _jsx(NotFound, {}) })] }), _jsxs(Route, { path: "admin", element: _jsx(AdminLayout, {}), children: [_jsx(Route, { index: true, element: _jsx(Dashboard, {}) }), _jsx(Route, { path: "pages/:id", element: _jsx(ContentEditor, { pages: true }, "pages") }), _jsx(Route, { path: "games/import", element: _jsx(GamesImport, {}) }), _jsx(Route, { path: ":kind", element: _jsx(ContentList, {}) }), _jsx(Route, { path: ":kind/:id", element: _jsx(ContentEditor, {}) })] })] }) }) }));
}
