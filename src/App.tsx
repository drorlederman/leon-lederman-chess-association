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
const Submissions = lazy(() => import('./pages/admin/Submissions'));

export default function App() {
  return (
    <BrowserRouter>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="activities" element={<Activities />} />
              <Route path="activities/:id" element={<ActivityPage />} />
              <Route path="announcements" element={<Announcements />} />
              <Route path="announcements/:id" element={<AnnouncementPage />} />
              <Route path="openings" element={<Openings />} />
              <Route path="openings/:id" element={<OpeningPage />} />
              <Route path="memorial" element={<Memorial />} />
              <Route path="memorial/games" element={<Games />} />
              <Route path="memorial/games/:id" element={<GamePage />} />
              <Route path="memorial/eulogies/:id" element={<TributePage kind="eulogies" />} />
              <Route path="memorial/letters/:id" element={<TributePage kind="letters" />} />
              <Route path="about" element={<About />} />
              <Route path="*" element={<NotFound />} />
            </Route>
            <Route path="admin" element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="pages/:id" element={<ContentEditor pages key="pages" />} />
              <Route path="games/import" element={<GamesImport />} />
              <Route path="submissions" element={<Submissions />} />
              <Route path=":kind" element={<ContentList />} />
              <Route path=":kind/:id" element={<ContentEditor />} />
            </Route>
          </Routes>
        </Suspense>
    </BrowserRouter>
  );
}
