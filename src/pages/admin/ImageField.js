import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useId, useState } from 'react';
import { adminImageUrl, uploadImage } from '../../lib/admin';
export function ImageField({ label, kind, docId, value, required, onChange, onDiscard }) {
    const id = useId();
    const [url, setUrl] = useState(null);
    const [busy, setBusy] = useState(false);
    const [err, setErr] = useState('');
    useEffect(() => {
        let alive = true;
        setUrl(null);
        if (value?.path)
            adminImageUrl(value.path).then((u) => alive && setUrl(u)).catch(() => alive && setUrl(null));
        return () => {
            alive = false;
        };
    }, [value?.path]);
    async function onFile(file) {
        if (!file)
            return;
        setErr('');
        setBusy(true);
        try {
            const path = await uploadImage(kind, docId, file);
            if (value?.path)
                onDiscard(value.path);
            onChange({ path, alt: value?.alt ?? '', caption: value?.caption ?? '' });
        }
        catch (e) {
            setErr(e.message || 'ההעלאה נכשלה');
        }
        finally {
            setBusy(false);
        }
    }
    return (_jsxs("fieldset", { className: "field image-field", children: [_jsxs("legend", { children: [label, required && _jsx("span", { className: "req", children: " (\u05D7\u05D5\u05D1\u05D4)" })] }), value?.path ? (_jsxs("div", { className: "image-field-preview", children: [url ? _jsx("img", { src: url, alt: "" }) : _jsx("div", { className: "img-placeholder", "aria-hidden": "true" }), _jsxs("div", { className: "image-field-meta", children: [_jsxs("label", { htmlFor: `${id}-alt`, children: ["\u05D8\u05E7\u05E1\u05D8 \u05D7\u05DC\u05D5\u05E4\u05D9 (\u05EA\u05D9\u05D0\u05D5\u05E8 \u05D4\u05EA\u05DE\u05D5\u05E0\u05D4 \u05DC\u05E7\u05D5\u05E8\u05D0\u05D9 \u05DE\u05E1\u05DA) ", _jsx("span", { className: "req", children: "(\u05D7\u05D5\u05D1\u05D4 \u05DC\u05E4\u05E8\u05E1\u05D5\u05DD)" })] }), _jsx("input", { id: `${id}-alt`, type: "text", value: value.alt ?? '', onChange: (e) => onChange({ ...value, alt: e.target.value }) }), _jsx("label", { htmlFor: `${id}-caption`, children: "\u05DB\u05D9\u05EA\u05D5\u05D1 (\u05D0\u05D5\u05E4\u05E6\u05D9\u05D5\u05E0\u05DC\u05D9, \u05D9\u05D5\u05E6\u05D2 \u05DE\u05EA\u05D7\u05EA \u05DC\u05EA\u05DE\u05D5\u05E0\u05D4)" }), _jsx("input", { id: `${id}-caption`, type: "text", value: value.caption ?? '', onChange: (e) => onChange({ ...value, caption: e.target.value }) }), _jsxs("div", { className: "row-actions", children: [_jsxs("label", { className: "btn btn-ghost btn-sm file-btn", children: ["\u05D4\u05D7\u05DC\u05E4\u05EA \u05EA\u05DE\u05D5\u05E0\u05D4", _jsx("input", { type: "file", accept: "image/jpeg,image/png,image/webp,image/gif,image/avif", onChange: (e) => onFile(e.target.files?.[0]) })] }), _jsx("button", { type: "button", className: "btn btn-ghost btn-sm btn-danger", onClick: () => {
                                            onDiscard(value.path);
                                            onChange(null);
                                        }, children: "\u05D4\u05E1\u05E8\u05EA \u05EA\u05DE\u05D5\u05E0\u05D4" })] })] })] })) : (_jsxs("label", { className: "btn btn-ghost file-btn", children: [busy ? 'מעלה…' : 'העלאת תמונה', _jsx("input", { type: "file", accept: "image/jpeg,image/png,image/webp,image/gif,image/avif", disabled: busy, onChange: (e) => onFile(e.target.files?.[0]), "aria-describedby": `${id}-hint` })] })), _jsx("p", { id: `${id}-hint`, className: "hint", children: "JPG, PNG, WebP, GIF \u05D0\u05D5 AVIF, \u05E2\u05D3 15MB. \u05D4\u05EA\u05DE\u05D5\u05E0\u05D4 \u05EA\u05D4\u05D9\u05D4 \u05E4\u05E8\u05D8\u05D9\u05EA \u05E2\u05D3 \u05DC\u05E4\u05E8\u05E1\u05D5\u05DD \u05D4\u05EA\u05D5\u05DB\u05DF." }), busy && value?.path && _jsx("p", { role: "status", children: "\u05DE\u05E2\u05DC\u05D4\u2026" }), err && (_jsx("p", { className: "error-note", role: "alert", children: err }))] }));
}
