import { useId, useRef, useState, type FormEvent } from 'react';
import { LIMITS, submitContribution, type SubmissionInput } from '../lib/submit';
import type { SubmissionType } from '../lib/types';

type Props =
  | { mode: 'tribute' }
  | { mode: 'comment'; target: string; targetTitle: string };

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/**
 * טופס ציבורי לשליחת הספד/זיכרון או תגובה. כל הודעה נשמרת לאישור
 * ואינה מוצגת באתר עד שמנהל מאשר אותה.
 */
export function ContributionForm(props: Props) {
  const uid = useId();
  const isComment = props.mode === 'comment';
  const [type, setType] = useState<SubmissionType>(isComment ? 'comment' : 'eulogy');
  const [f, setF] = useState({ name: '', relation: '', email: '', title: '', body: '', consent: false, website: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const statusRef = useRef<HTMLParagraphElement>(null);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }));
  const id = (k: string) => `${uid}-${k}`;

  function validate() {
    const e: Record<string, string> = {};
    if (f.name.trim().length < 2) e.name = 'נא לכתוב שם (לפחות 2 תווים).';
    if (f.body.trim().length < 2) e.body = isComment ? 'נא לכתוב את התגובה.' : 'נא לכתוב את הדברים.';
    if (f.email.trim() && !EMAIL_RE.test(f.email.trim())) e.email = 'כתובת הדוא"ל אינה תקינה.';
    if (!f.consent) e.consent = 'נא לאשר את הפרסום באתר.';
    return e;
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(id(Object.keys(e)[0]))?.focus();
      return;
    }
    setState('sending');
    try {
      // שדה מלכודת לבוטים: אדם לא רואה אותו ולא ממלא אותו
      if (!f.website) {
        const input: SubmissionInput = { type, name: f.name, relation: f.relation, email: f.email, body: f.body };
        if (!isComment) input.title = f.title;
        else Object.assign(input, { target: props.target, targetTitle: props.targetTitle });
        await submitContribution(input);
      }
      setState('sent');
    } catch {
      setState('failed');
    }
    setTimeout(() => statusRef.current?.focus(), 0);
  }

  if (state === 'sent') {
    return (
      <div className="contribution-done" role="status">
        <p ref={statusRef} tabIndex={-1} className="ok-note">
          תודה{f.name.trim() ? `, ${f.name.trim()}` : ''}. הדברים התקבלו ויפורסמו באתר לאחר אישור המשפחה.
        </p>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => {
            setF({ name: '', relation: '', email: '', title: '', body: '', consent: false, website: '' });
            setState('idle');
          }}
        >
          {isComment ? 'כתיבת תגובה נוספת' : 'שליחת דברים נוספים'}
        </button>
      </div>
    );
  }

  const err = (k: string) =>
    errors[k] ? (
      <p id={id(`${k}-err`)} className="field-error">
        {errors[k]}
      </p>
    ) : null;
  const described = (k: string, hint?: boolean) =>
    [hint ? id(`${k}-hint`) : '', errors[k] ? id(`${k}-err`) : ''].filter(Boolean).join(' ') || undefined;

  return (
    <form className="contribution-form" onSubmit={onSubmit} noValidate aria-label={isComment ? 'הוספת תגובה' : 'שיתוף הספד או זיכרון'}>
      {!isComment && (
        <fieldset className="field contribution-type">
          <legend>מה תרצו לשתף?</legend>
          <div className="choice-row">
            <label>
              <input type="radio" name={id('type')} checked={type === 'eulogy'} onChange={() => setType('eulogy')} /> הספד
            </label>
            <label>
              <input type="radio" name={id('type')} checked={type === 'letter'} onChange={() => setType('letter')} /> זיכרון או מכתב
            </label>
          </div>
        </fieldset>
      )}
      <div className="field-row">
        <div className="field">
          <label htmlFor={id('name')}>
            שם <span className="req">(חובה)</span>
          </label>
          <input id={id('name')} type="text" autoComplete="name" maxLength={LIMITS.name} value={f.name} onChange={set('name')}
            aria-invalid={!!errors.name || undefined} aria-describedby={described('name')} required />
          {err('name')}
        </div>
        <div className="field">
          <label htmlFor={id('relation')}>קשר ללאון</label>
          <input id={id('relation')} type="text" maxLength={LIMITS.relation} value={f.relation} onChange={set('relation')}
            aria-describedby={id('relation-hint')} />
          <p id={id('relation-hint')} className="hint">למשל: תלמיד, חבר למועדון, בן משפחה.</p>
        </div>
      </div>
      {!isComment && (
        <div className="field">
          <label htmlFor={id('title')}>כותרת</label>
          <input id={id('title')} type="text" maxLength={LIMITS.title} value={f.title} onChange={set('title')} />
        </div>
      )}
      <div className="field">
        <label htmlFor={id('body')}>
          {isComment ? 'התגובה' : 'הדברים'} <span className="req">(חובה)</span>
        </label>
        <textarea id={id('body')} rows={isComment ? 4 : 9} maxLength={LIMITS.body} value={f.body} onChange={set('body')}
          aria-invalid={!!errors.body || undefined} aria-describedby={described('body')} required />
        {err('body')}
      </div>
      <div className="field">
        <label htmlFor={id('email')}>דוא"ל</label>
        <input id={id('email')} type="email" dir="ltr" autoComplete="email" maxLength={LIMITS.email} value={f.email} onChange={set('email')}
          aria-invalid={!!errors.email || undefined} aria-describedby={described('email', true)} />
        <p id={id('email-hint')} className="hint">לא חובה. לא יוצג באתר; ישמש רק את המשפחה ליצירת קשר במידת הצורך.</p>
        {err('email')}
      </div>
      <div className="field-hp" aria-hidden="true">
        <label htmlFor={id('website')}>אתר</label>
        <input id={id('website')} type="text" tabIndex={-1} autoComplete="off" value={f.website} onChange={set('website')} />
      </div>
      <div className="field field-check">
        <input id={id('consent')} type="checkbox" checked={f.consent}
          onChange={(e) => setF((p) => ({ ...p, consent: e.target.checked }))}
          aria-invalid={!!errors.consent || undefined} aria-describedby={described('consent')} />
        <label htmlFor={id('consent')}>אני מסכים/ה שהדברים והשם יפורסמו באתר לאחר אישור המשפחה.</label>
      </div>
      {err('consent')}
      <p className="hint">הדברים לא יופיעו באתר מיד: המשפחה קוראת כל הודעה לפני הפרסום.</p>
      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={state === 'sending'}>
          {state === 'sending' ? 'שולח…' : isComment ? 'שליחת התגובה' : 'שליחה'}
        </button>
      </div>
      {state === 'failed' && (
        <p ref={statusRef} tabIndex={-1} className="error-note" role="alert">
          השליחה נכשלה. בדקו את החיבור ונסו שוב.
        </p>
      )}
    </form>
  );
}
