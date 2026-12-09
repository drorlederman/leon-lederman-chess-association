import { useEffect, useState } from 'react';
import { publicFileUrl } from '../lib/firebase';
import type { ImageRef } from '../lib/types';

interface Props {
  image?: ImageRef | null;
  className?: string;
  sizes?: string;
  /** בתצוגה מקדימה בממשק הניהול טוענים גם קובצי טיוטה (באמצעות הרשאת מנהל) */
  admin?: boolean;
  showCaption?: boolean;
  loading?: 'lazy' | 'eager';
}

export function Img({ image, className, admin, showCaption, loading = 'lazy' }: Props) {
  const [src, setSrc] = useState<string | null>(null);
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
    } else {
      setSrc(publicFileUrl(image.path));
    }
    return () => {
      alive = false;
    };
  }, [image?.path, admin]);

  if (!image?.path || failed) return null;
  const img = src ? (
    <img src={src} alt={image.alt || ''} loading={loading} decoding="async" onError={() => setFailed(true)} />
  ) : (
    <div className="img-placeholder" aria-hidden="true" />
  );

  if (showCaption && image.caption) {
    return (
      <figure className={className}>
        {img}
        <figcaption>{image.caption}</figcaption>
      </figure>
    );
  }
  return <div className={className}>{img}</div>;
}
