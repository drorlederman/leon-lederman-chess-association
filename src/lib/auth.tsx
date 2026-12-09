import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  GoogleAuthProvider,
  onIdTokenChanged,
  signInWithCredential,
  signInWithPopup,
  signOut as fbSignOut,
  type User,
} from 'firebase/auth';
import { useEmulators } from './firebase';
import { auth } from './services';

interface AuthState {
  user: User | null;
  /** נקבע לפי custom claim מהשרת. משמש לתצוגה בלבד — האכיפה בכללי האבטחה. */
  isAdmin: boolean;
  loading: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
}

const Ctx = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(
    () =>
      onIdTokenChanged(auth, async (u) => {
        setUser(u);
        if (u) {
          const token = await u.getIdTokenResult();
          setIsAdmin(token.claims.admin === true);
        } else {
          setIsAdmin(false);
        }
        setLoading(false);
      }),
    [],
  );

  const value: AuthState = {
    user,
    isAdmin,
    loading,
    async signIn() {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await signInWithPopup(auth, provider);
    },
    async signOut() {
      await fbSignOut(auth);
    },
    async refresh() {
      if (!auth.currentUser) return;
      const token = await auth.currentUser.getIdTokenResult(true);
      setIsAdmin(token.claims.admin === true);
    },
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useAuth must be used inside AuthProvider');
  return v;
}

// עזר לבדיקות אוטומטיות בלבד: מאפשר התחברות ל-Auth Emulator ללא חלון קופץ.
// לא קיים בבנייה שמחוברת לפרויקט אמיתי.
if (useEmulators && typeof window !== 'undefined') {
  (window as unknown as Record<string, unknown>).__emulatorSignIn = (email: string, sub: string) =>
    signInWithCredential(
      auth,
      GoogleAuthProvider.credential(JSON.stringify({ sub, email, email_verified: true, name: email })),
    );
}
