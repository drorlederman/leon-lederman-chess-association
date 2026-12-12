import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { publicFileUrl } from '../lib/firebase';
export function Img({ image, className, admin, showCaption, loading = 'lazy' }) {
    const [src, setSrc] = useState(null);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        let alive = true;
        setFailed(false);
        if (!image?.path) {
            setSrc(null);
            return;
        }
        if (admin) {
            import('../lib/admin')
                .then((m) => m.adminImageUrl(image.path))
                .then((u) => alive && setSrc(u))
                .catch(() => alive && setFailed(true));
        }
        else {
            setSrc(publicFileUrl(image.path));
        }
        return () => {
            alive = false;
        };
    }, [image?.path, admin]);
    if (!image?.path || failed)
        return null;
    const img = src ? (_jsx("img", { src: src, alt: image.alt || '', loading: loading, decoding: "async", onError: () => setFailed(true) })) : (_jsx("div", { className: "img-placeholder", "aria-hidden": "true" }));
    if (showCaption && image.caption) {
        return (_jsxs("figure", { className: className, children: [img, _jsx("figcaption", { children: image.caption })] }));
    }
    return _jsx("div", { className: className, children: img });
}
