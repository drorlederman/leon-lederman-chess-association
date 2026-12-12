export const SITE_NAME = 'עמותת לאון לדרמן לקידום השחמט';
export const SITE_SHORT = 'עמותת לאון לדרמן';
export const SITE_URL = (import.meta.env.VITE_SITE_URL || '').replace(/\/$/, '');
export const NAV = [
    { to: '/', label: 'דף הבית', end: true },
    { to: '/activities', label: 'פעילות העמותה' },
    { to: '/announcements', label: 'הודעות' },
    { to: '/openings', label: 'פתיחות' },
    { to: '/memorial', label: 'לזכרו של לאון' },
    { to: '/about', label: 'אודות' },
];
