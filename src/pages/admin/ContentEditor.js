import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteObject, ref } from 'firebase/storage';
import { storage } from '../../lib/services';
import { adminGet, deleteContent, newDocId, rotateFiles, saveDoc } from '../../lib/admin';
import { KINDS, PAGE_DEFS } from '../../lib/schemas';
import { ErrorNote, Loading } from '../../components/ui';
import NotFound from '../public/NotFound';
import { ImageField } from './ImageField';
import { Preview } from './Preview';
import { StatusBadge } from './Dashboard';
import { imagesMissingAlt, missingFields } from './missing';
import { ChessField } from './ChessFields';
import { parseLine } from '../../lib/chess';
function resolve(kindParam, idParam) {
    if (kindParam === 'pages') {
        const def = PAGE_DEFS[idParam];
        if (!def)
            return null;
        return { kind: 'pages', label: def.label, singular: 'עמוד', fields: def.fields, publicPath: def.publicPath, isPage: true };
    }
    const def = KINDS[kindParam];
    if (!def)
        return null;
    return {
        kind: def.kind,
        label: def.label,
        singular: def.singular,
        fields: def.fields,
        publicPath: def.publicPath?.(idParam),
        isPage: false,
    };
}
export default function ContentEditor({ pages }) {
    const params = useParams();
    const kindParam = pages ? 'pages' : params.kind ?? '';
    const idParam = params.id ?? '';
    const def = resolve(kindParam, idParam);
    const isNew = idParam === 'new';
    const [docId] = useState(() => (isNew && def ? newDocId(def.kind) : idParam));
    const navigate = useNavigate();
    const [previous, setPrevious] = useState(null);
    const [form, setForm] = useState({});
    const [loading, setLoading] = useState(!isNew);
    const [loadError, setLoadError] = useState(null);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState(null);
    const [preview, setPreview] = useState(false);
    const [dirty, setDirty] = useState(false);
    // קבצים שהועלו בעריכה זו ולא נשמרו — יימחקו אם יוחלפו
    const sessionUploads = useRef(new Set());
    const msgRef = useRef(null);
    useEffect(() => {
        if (!def || isNew)
            return;
        let alive = true;
        setLoading(true);
        adminGet(def.kind, docId)
            .then((d) => {
            if (!alive)
                return;
            if (d) {
                const { id: _id, ...rest } = d;
                void _id;
                setPrevious(rest);
                setForm(rest);
            }
            setLoading(false);
        })
            .catch((e) => {
            if (alive) {
                setLoadError(e);
                setLoading(false);
            }
        });
        return () => {
            alive = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [kindParam, docId]);
    useEffect(() => {
        if (!dirty)
            return;
        const h = (e) => e.preventDefault();
        window.addEventListener('beforeunload', h);
        return () => window.removeEventListener('beforeunload', h);
    }, [dirty]);
    const status = previous?.status ?? undefined;
    const missing = useMemo(() => (def ? missingFields(def.fields, form) : []), [def, form]);
    if (!def)
        return _jsx(NotFound, {});
    if (loading)
        return _jsx(Loading, {});
    if (loadError)
        return _jsx(ErrorNote, { error: loadError });
    function set(name, value) {
        setForm((f) => ({ ...f, [name]: value }));
        setDirty(true);
    }
    function discard(path) {
        if (sessionUploads.current.has(path)) {
            sessionUploads.current.delete(path);
            deleteObject(ref(storage, path)).catch(() => { });
        }
    }
    function validate(target) {
        for (const f of def.fields) {
            if (f.required && missingFields([f], form).length)
                return `יש למלא את השדה "${f.label}".`;
        }
        if (target === 'published') {
            const noAlt = imagesMissingAlt(def.fields, form);
            if (noAlt.length)
                return `יש להוסיף טקסט חלופי לתמונה בשדה "${noAlt[0].label}" לפני פרסום.`;
        }
        for (const f of def.fields) {
            if ((f.type === 'moves' || f.type === 'pgn') && form[f.name]) {
                const r = parseLine(form[f.name]);
                if (r.error)
                    return `השדה "${f.label}" אינו תקין: ${r.error}`;
            }
        }
        const s = form.startDate;
        const e = form.endDate;
        if (s && e && e < s)
            return 'תאריך הסיום מוקדם מתאריך ההתחלה.';
        return null;
    }
    function announce(type, text) {
        setMessage({ type, text });
        requestAnimationFrame(() => msgRef.current?.focus());
    }
    async function run(target, opts = {}) {
        const problem = validate(target);
        if (problem) {
            announce('error', problem);
            return;
        }
        setBusy(true);
        setMessage(null);
        try {
            const saved = await saveDoc(def.kind, docId, form, target, previous);
            if (opts.rotate)
                await rotateFiles(def.kind, docId);
            const fresh = await adminGet(def.kind, docId);
            const { id: _id, ...rest } = fresh ?? { id: docId, ...saved };
            void _id;
            sessionUploads.current.clear();
            setPrevious(rest);
            setForm(rest);
            setDirty(false);
            announce('ok', target === 'published'
                ? status === 'published'
                    ? 'השינויים נשמרו ומוצגים באתר.'
                    : 'התוכן פורסם ומוצג באתר.'
                : opts.rotate
                    ? 'הפרסום בוטל. התוכן והתמונות שלו אינם נגישים עוד לציבור.'
                    : 'הטיוטה נשמרה. היא אינה מוצגת לציבור.');
            if (isNew)
                navigate(`/admin/${def.kind}/${docId}`, { replace: true });
        }
        catch (e) {
            console.error(e);
            announce('error', 'השמירה נכשלה. בדקו את החיבור ואת הרשאות הניהול ונסו שוב.');
        }
        finally {
            setBusy(false);
        }
    }
    async function onDelete() {
        if (!window.confirm('למחוק את הפריט לצמיתות, כולל התמונות שלו? לא ניתן לבטל פעולה זו.'))
            return;
        setBusy(true);
        try {
            await deleteContent(def.kind, docId);
            sessionUploads.current.forEach((p) => discard(p));
            navigate(`/admin/${def.kind}`, { replace: true });
        }
        catch (e) {
            console.error(e);
            announce('error', 'המחיקה נכשלה.');
            setBusy(false);
        }
    }
    const onSubmit = (e) => {
        e.preventDefault();
        run(status === 'published' ? 'published' : 'draft');
    };
    const title = def.isPage
        ? `עריכת עמוד: ${def.label}`
        : isNew
            ? `${def.singular} חדש${def.singular.endsWith('ה') ? 'ה' : ''}`
            : `עריכת ${def.singular}`;
    return (_jsxs("div", { className: "editor", children: [_jsxs("div", { className: "admin-title-row", children: [_jsxs("div", { children: [_jsxs("p", { className: "crumbs", children: [_jsx(Link, { to: "/admin", children: "\u05E0\u05D9\u05D4\u05D5\u05DC" }), " \u203A", ' ', def.isPage ? 'עמודי האתר' : _jsx(Link, { to: `/admin/${def.kind}`, children: def.label })] }), _jsx("h1", { children: title })] }), _jsxs("div", { className: "editor-status", children: [_jsx(StatusBadge, { status: status ?? (def.isPage ? undefined : 'draft') }), dirty && _jsx("span", { className: "badge badge-warn", children: "\u05E9\u05D9\u05E0\u05D5\u05D9\u05D9\u05DD \u05E9\u05DC\u05D0 \u05E0\u05E9\u05DE\u05E8\u05D5" }), status === 'published' && def.publicPath && (_jsx(Link, { to: def.publicPath, target: "_blank", rel: "noopener", children: "\u05E6\u05E4\u05D9\u05D9\u05D4 \u05D1\u05D0\u05EA\u05E8" }))] })] }), _jsx("div", { ref: msgRef, tabIndex: -1, "aria-live": "polite", className: "editor-message-wrap", children: message && (_jsx("p", { className: message.type === 'ok' ? 'ok-note' : 'error-note', role: message.type === 'error' ? 'alert' : 'status', children: message.text })) }), missing.length > 0 && !preview && (_jsxs("p", { className: "todo", children: [_jsx("span", { className: "badge badge-todo", children: "\u05DC\u05D4\u05E9\u05DC\u05DE\u05D4" }), " ", missing.map((f) => f.label).join(', '), _jsx("span", { className: "muted", children: " \u2014 \u05E1\u05D9\u05DE\u05D5\u05DF \u05D6\u05D4 \u05DE\u05D5\u05E6\u05D2 \u05D1\u05DE\u05DE\u05E9\u05E7 \u05D4\u05E0\u05D9\u05D4\u05D5\u05DC \u05D1\u05DC\u05D1\u05D3." })] })), _jsxs("div", { className: "editor-toolbar", role: "toolbar", "aria-label": "\u05E4\u05E2\u05D5\u05DC\u05D5\u05EA", children: [_jsx("button", { type: "button", className: "btn btn-ghost", "aria-pressed": preview, onClick: () => setPreview((p) => !p), children: preview ? 'חזרה לעריכה' : 'תצוגה מקדימה' }), status === 'published' ? (_jsxs(_Fragment, { children: [_jsx("button", { type: "button", className: "btn btn-primary", disabled: busy, onClick: () => run('published'), children: "\u05E9\u05DE\u05D9\u05E8\u05D4 \u05D5\u05E2\u05D3\u05DB\u05D5\u05DF \u05D1\u05D0\u05EA\u05E8" }), _jsx("button", { type: "button", className: "btn btn-ghost", disabled: busy, onClick: () => run('draft', { rotate: true }), children: "\u05D1\u05D9\u05D8\u05D5\u05DC \u05E4\u05E8\u05E1\u05D5\u05DD" })] })) : (_jsxs(_Fragment, { children: [_jsx("button", { type: "button", className: "btn btn-ghost", disabled: busy, onClick: () => run('draft'), children: "\u05E9\u05DE\u05D9\u05E8\u05EA \u05D8\u05D9\u05D5\u05D8\u05D4" }), _jsx("button", { type: "button", className: "btn btn-primary", disabled: busy, onClick: () => run('published'), children: "\u05E4\u05E8\u05E1\u05D5\u05DD" })] })), !def.isPage && previous && (_jsx("button", { type: "button", className: "btn btn-ghost btn-danger", disabled: busy, onClick: onDelete, children: "\u05DE\u05D7\u05D9\u05E7\u05D4" })), busy && (_jsx("span", { role: "status", className: "muted", children: "\u05E9\u05D5\u05DE\u05E8\u2026" }))] }), preview ? (_jsxs("section", { className: "preview-frame", "aria-label": "\u05EA\u05E6\u05D5\u05D2\u05D4 \u05DE\u05E7\u05D3\u05D9\u05DE\u05D4", children: [_jsx("p", { className: "preview-label", children: "\u05EA\u05E6\u05D5\u05D2\u05D4 \u05DE\u05E7\u05D3\u05D9\u05DE\u05D4 \u2014 \u05DB\u05DA \u05D9\u05D9\u05E8\u05D0\u05D4 \u05D4\u05EA\u05D5\u05DB\u05DF \u05D1\u05D0\u05EA\u05E8 (\u05DC\u05D0 \u05E0\u05E9\u05DE\u05E8 \u05E2\u05D3\u05D9\u05D9\u05DF)" }), _jsx(Preview, { kind: def.kind, id: docId, data: form })] })) : (_jsx("form", { className: "editor-form", onSubmit: onSubmit, noValidate: true, children: def.fields.map((f) => (_jsx(Field, { f: f, value: form[f.name], onChange: (v) => set(f.name, v), kind: def.kind, docId: docId, onDiscard: discard, onUploaded: (p) => sessionUploads.current.add(p), todo: missing.includes(f), form: form, setMany: (patch) => {
                        setForm((cur) => ({ ...cur, ...patch }));
                        setDirty(true);
                    } }, f.name))) }))] }));
}
function Field({ f, value, onChange, kind, docId, onDiscard, onUploaded, todo, form, setMany, }) {
    const id = `f-${f.name}`;
    if (f.type === 'moves' || f.type === 'pgn' || f.type === 'movenotes') {
        return _jsx(ChessField, { f: f, value: value, onChange: onChange, form: form, setMany: setMany, todo: todo });
    }
    const hintId = f.help ? `${id}-hint` : undefined;
    if (f.type === 'image') {
        return (_jsx(ImageField, { label: f.label, kind: kind, docId: docId, value: value, required: f.required, onDiscard: onDiscard, onChange: (v) => {
                if (v?.path && v.path !== value?.path)
                    onUploaded(v.path);
                onChange(v);
            } }));
    }
    if (f.type === 'checkbox') {
        return (_jsxs("div", { className: "field field-check", children: [_jsx("input", { id: id, type: "checkbox", checked: value === true, onChange: (e) => onChange(e.target.checked) }), _jsx("label", { htmlFor: id, children: f.label })] }));
    }
    const common = {
        id,
        'aria-describedby': hintId,
        'aria-required': f.required || undefined,
        dir: f.ltr ? 'ltr' : 'auto',
    };
    return (_jsxs("div", { className: "field", children: [_jsxs("label", { htmlFor: id, children: [f.label, f.required && _jsx("span", { className: "req", children: " (\u05D7\u05D5\u05D1\u05D4)" }), todo && !f.required && _jsx("span", { className: "badge badge-todo", children: "\u05DC\u05D4\u05E9\u05DC\u05DE\u05D4" })] }), f.type === 'select' ? (_jsx("select", { ...common, value: value ?? f.options?.[0]?.value ?? '', onChange: (e) => onChange(e.target.value), children: f.options?.map((o) => (_jsx("option", { value: o.value, children: o.label }, o.value))) })) : f.type === 'textarea' ? (_jsx("textarea", { ...common, rows: f.name === 'summary' || f.name === 'intro' ? 3 : 10, value: value ?? '', onChange: (e) => onChange(e.target.value) })) : f.type === 'number' ? (_jsx("input", { ...common, type: "number", inputMode: "numeric", value: typeof value === 'number' ? value : '', onChange: (e) => onChange(e.target.value === '' ? null : Number(e.target.value)) })) : (_jsx("input", { ...common, type: f.type, value: value ?? '', onChange: (e) => onChange(e.target.value) })), f.help && (_jsx("p", { id: hintId, className: "hint", children: f.help }))] }));
}
