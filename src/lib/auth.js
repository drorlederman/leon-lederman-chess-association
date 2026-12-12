import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useEffect, useState } from 'react';
import { GoogleAuthProvider, onIdTokenChanged, signInWithCredential, signInWithPopup, signOut as fbSignOut, } from 'firebase/auth';
import { useEmulators } from './firebase';
import { auth } from './services';
const Ctx = createContext(null);
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [loading, setLoading] = useState(true);
    useEffect(() => onIdTokenChanged(auth, async (u) => {
        setUser(u);
        if (u) {
            const token = await u.getIdTokenResult();
            setIsAdmin(token.claims.admin === true);
        }
        else {
            setIsAdmin(false);
        }
        setLoading(false);
    }), []);
    const value = {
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
            if (!auth.currentUser)
                return;
            const token = await auth.currentUser.getIdTokenResult(true);
            setIsAdmin(token.claims.admin === true);
        },
    };
    return _jsx(Ctx.Provider, { value: value, children: children });
}
export function useAuth() {
    const v = useContext(Ctx);
    if (!v)
        throw new Error('useAuth must be used inside AuthProvider');
    return v;
}
// עזר לבדיקות אוטומטיות בלבד: מאפשר התחברות ל-Auth Emulator ללא חלון קופץ.
// לא קיים בבנייה שמחוברת לפרויקט אמיתי.
if (useEmulators && typeof window !== 'undefined') {
    window.__emulatorSignIn = (email, sub) => signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify({ sub, email, email_verified: true, name: email })));
}
