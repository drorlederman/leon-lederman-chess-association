export type Status = 'draft' | 'published';

export type Kind = 'pages' | 'activities' | 'announcements' | 'eulogies' | 'letters' | 'gallery';

export interface ImageRef {
  /** נתיב מלא ב-Storage: content/{kind}/{docId}/{fileName} */
  path: string;
  alt: string;
  caption?: string;
}

export interface BaseDoc {
  id: string;
  status: Status;
  files?: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
  [key: string]: unknown;
}

export interface Activity extends BaseDoc {
  title: string;
  summary?: string;
  body?: string;
  image?: ImageRef | null;
  startDate?: string;
  endDate?: string;
  time?: string;
  location?: string;
  linkUrl?: string;
  linkLabel?: string;
  featured?: boolean;
}

export interface Announcement extends BaseDoc {
  title: string;
  summary?: string;
  body?: string;
  image?: ImageRef | null;
  publishDate?: string;
}

export interface Tribute extends BaseDoc {
  title: string;
  author?: string;
  date?: string;
  body?: string;
  image?: ImageRef | null;
}

export interface GalleryItem extends BaseDoc {
  image?: ImageRef | null;
  caption?: string;
  date?: string;
  order?: number;
}

export interface HomePage extends BaseDoc {
  intro?: string;
  memorialTeaser?: string;
}

export interface MemorialPage extends BaseDoc {
  title?: string;
  lifeStory?: string;
  image?: ImageRef | null;
}

export interface AboutPage extends BaseDoc {
  body?: string;
  contactEmail?: string;
  contactPhone?: string;
  contactAddress?: string;
  contactNote?: string;
  image?: ImageRef | null;
}
