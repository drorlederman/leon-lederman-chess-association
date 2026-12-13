export type Status = 'draft' | 'published';

export type Kind = 'pages' | 'activities' | 'announcements' | 'eulogies' | 'letters' | 'gallery' | 'openings' | 'games';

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
  /** שנה לציר הזמן (גם משוערת) */
  year?: number;
  approx?: boolean;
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

export interface Opening extends BaseDoc {
  /** שם בעברית */
  title: string;
  nameEn?: string;
  eco?: string;
  level?: string;
  summary?: string;
  /** רצף המסעים, למשל "1. e4 e5 2. Nf3 Nc6" */
  moves: string;
  /** הסבר לכל מסע, לפי הסדר */
  moveNotes?: string[];
  ideasWhite?: string;
  ideasBlack?: string;
  pitfalls?: string;
  furtherStudy?: string;
  orientation?: 'white' | 'black';
  order?: number;
}

export interface Game extends BaseDoc {
  title: string;
  pgn: string;
  white?: string;
  black?: string;
  result?: string;
  event?: string;
  site?: string;
  /** YYYY, YYYY-MM או YYYY-MM-DD */
  date?: string;
  round?: string;
  eco?: string;
  opening?: string;
  intro?: string;
  orientation?: 'white' | 'black';
  featured?: boolean;
  source?: string;
}
