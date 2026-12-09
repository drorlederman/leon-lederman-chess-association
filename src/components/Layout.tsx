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
    if (!first.current) document.getElementById('main')?.focus({ preventScroll: true });
    first.current = false;
  }, [pathname, hash]);
  return null;
}

export function Layout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <a href="#main" className="skip-link">
        דלג לתוכן הראשי
      </a>
      <ScrollManager />
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            <LogoMark />
            <span className="brand-text">{SITE_NAME}</span>
          </Link>
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={open}
            aria-controls="main-nav"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="menu-icon" aria-hidden="true" />
            <span>{open ? 'סגירת תפריט' : 'תפריט'}</span>
          </button>
          <nav id="main-nav" aria-label="ניווט ראשי" className={open ? 'open' : ''}>
            <ul>
              {NAV.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} end={item.end} className={item.to === '/memorial' ? 'nav-memorial' : undefined}>
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <LogoMark size={32} />
            <span>{SITE_NAME}</span>
          </div>
          <nav aria-label="ניווט תחתון">
            <ul>
              {NAV.slice(1).map((item) => (
                <li key={item.to}>
                  <Link to={item.to}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="footer-admin">
            <Link to="/admin">כניסת מנהלים</Link>
          </p>
        </div>
      </footer>
    </>
  );
}
