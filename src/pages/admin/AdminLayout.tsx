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
  return (
    <div className="admin-gate">
      <LogoMark size={56} />
      <h1>כניסה לממשק הניהול</h1>
      <p>הכניסה מיועדת למנהלי האתר בלבד, באמצעות חשבון Google.</p>
      <button
        type="button"
        className="btn btn-primary"
        onClick={() =>
          signIn().catch((e) => {
            if (e?.code !== 'auth/popup-closed-by-user' && e?.code !== 'auth/cancelled-popup-request')
              setErr('ההתחברות נכשלה. נסו שוב.');
          })
        }
      >
        התחברות עם Google
      </button>
      {err && (
        <p className="error-note" role="alert">
          {err}
        </p>
      )}
      <p>
        <Link to="/">חזרה לאתר</Link>
      </p>
    </div>
  );
}

function NotAuthorized() {
  const { user, signOut, refresh } = useAuth();
  const [checking, setChecking] = useState(false);
  return (
    <div className="admin-gate">
      <h1>אין הרשאת ניהול</h1>
      <p>
        התחברת כ־<bdi dir="ltr">{user?.email}</bdi>, אך לחשבון זה אין הרשאת ניהול.
      </p>
      <p className="muted">
        אם הוגדרה עבורך הרשאה זה עתה (באמצעות סקריפט ההקמה), לחצו על "בדיקה חוזרת".
      </p>
      <div className="row-actions">
        <button
          type="button"
          className="btn btn-primary"
          disabled={checking}
          onClick={async () => {
            setChecking(true);
            await refresh();
            setChecking(false);
          }}
        >
          בדיקה חוזרת
        </button>
        <button type="button" className="btn btn-ghost" onClick={signOut}>
          התנתקות
        </button>
      </div>
      <p>
        <Link to="/">חזרה לאתר</Link>
      </p>
    </div>
  );
}

export default function AdminRoot() {
  return (
    <AuthProvider>
      <AdminLayout />
    </AuthProvider>
  );
}

function AdminLayout() {
  const { user, isAdmin, loading, signOut } = useAuth();
  return (
    <div className="admin">
      <Seo title="ממשק ניהול" noindex />
      <a href="#admin-main" className="skip-link">
        דלג לתוכן הראשי
      </a>
      {loading ? (
        <Loading />
      ) : !user ? (
        <Login />
      ) : !isAdmin ? (
        <NotAuthorized />
      ) : (
        <div className="admin-shell">
          <header className="admin-header">
            <Link to="/admin" className="brand">
              <LogoMark size={32} />
              <span>ניהול האתר</span>
            </Link>
            {useEmulators && <span className="badge badge-warn">סביבת אמולטור מקומית</span>}
            <div className="admin-user">
              <bdi dir="ltr">{user.email}</bdi>
              <Link to="/" target="_blank" rel="noopener">
                צפייה באתר
              </Link>
              <button type="button" className="btn btn-ghost btn-sm" onClick={signOut}>
                התנתקות
              </button>
            </div>
          </header>
          <div className="admin-body">
            <nav className="admin-nav" aria-label="ניווט ניהול">
              <ul>
                <li>
                  <NavLink to="/admin" end>
                    סקירה
                  </NavLink>
                </li>
                <li>
                  <NavLink to="/admin/submissions">הודעות מהציבור</NavLink>
                </li>
                <li className="admin-nav-group">עמודי האתר</li>
                <li>
                  <NavLink to="/admin/pages/home">דף הבית</NavLink>
                </li>
                <li>
                  <NavLink to="/admin/pages/memorial">לזכרו של לאון</NavLink>
                </li>
                <li>
                  <NavLink to="/admin/pages/about">אודות</NavLink>
                </li>
                <li className="admin-nav-group">תוכן</li>
                {Object.values(KINDS).map((k) => (
                  <li key={k.kind}>
                    <NavLink to={`/admin/${k.kind}`}>{k.label}</NavLink>
                  </li>
                ))}
              </ul>
            </nav>
            <main id="admin-main" className="admin-main" tabIndex={-1}>
              <Outlet />
            </main>
          </div>
        </div>
      )}
    </div>
  );
}
