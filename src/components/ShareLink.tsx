import { useState } from 'react';

export function ShareLink({ title }: { title: string }) {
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
    } catch (err) {
      if ((err as Error).name !== 'AbortError') setMsg('לא ניתן היה להעתיק. אפשר להעתיק את הכתובת משורת הדפדפן.');
    }
    setTimeout(() => setMsg(''), 4000);
  }
  return (
    <div className="share">
      <button type="button" className="btn btn-ghost btn-sm" onClick={share}>
        שיתוף קישור
      </button>
      <span role="status" aria-live="polite" className="share-msg">
        {msg}
      </span>
    </div>
  );
}
