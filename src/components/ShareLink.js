import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
export function ShareLink({ title }) {
    const [msg, setMsg] = useState('');
    async function share() {
        const url = window.location.href;
        try {
            if (navigator.share) {
                await navigator.share({ title, url });
                return;
            }
            await navigator.clipboard.writeText(url);
            setMsg('הקישור הועתק');
        }
        catch (err) {
            if (err.name !== 'AbortError')
                setMsg('לא ניתן היה להעתיק. אפשר להעתיק את הכתובת משורת הדפדפן.');
        }
        setTimeout(() => setMsg(''), 4000);
    }
    return (_jsxs("div", { className: "share", children: [_jsx("button", { type: "button", className: "btn btn-ghost btn-sm", onClick: share, children: "\u05E9\u05D9\u05EA\u05D5\u05E3 \u05E7\u05D9\u05E9\u05D5\u05E8" }), _jsx("span", { role: "status", "aria-live": "polite", className: "share-msg", children: msg })] }));
}
