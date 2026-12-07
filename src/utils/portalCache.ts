import type {
  AdminTeamMember,
  Batchmate,
  BatchNotice,
  GalleryItem,
  HoodieConfig,
  HoodieOrder,
  SiteConfig,
} from '../types';

export interface CachedPublicPortal {
  batchmates: Batchmate[];
  notices: BatchNotice[];
  gallery: GalleryItem[];
  adminTeam: AdminTeamMember[];
  publicOrders: HoodieOrder[];
  profile: string;
  hoodieConfig: HoodieConfig;
  siteConfig: SiteConfig;
  savedAt: number;
}

const IDB_NAME = 'orthohin27_portal_cache_v1';
const IDB_STORE = 'snapshots';
const IDB_KEY = 'public_portal';
const META_LS_KEY = 'orthohin27_site_meta_v1';

function openCacheDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function readCachedPortalSnapshot(): Promise<CachedPublicPortal | null> {
  const db = await openCacheDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_KEY);
      req.onsuccess = () => {
        const val = req.result as CachedPublicPortal | undefined;
        db.close();
        if (val && typeof val === 'object' && val.siteConfig && Array.isArray(val.batchmates)) {
          resolve(val);
        } else {
          resolve(null);
        }
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      try {
        db.close();
      } catch {
        // ignore
      }
      resolve(null);
    }
  });
}

export async function writeCachedPortalSnapshot(snapshot: CachedPublicPortal): Promise<void> {
  // Strip private contact info before caching publicly in browser storage
  const safeSnapshot: CachedPublicPortal = {
    ...snapshot,
    batchmates: snapshot.batchmates.map(({ email: _e, phone: _p, ownerEmail: _oe, ...pub }) => pub),
    publicOrders: snapshot.publicOrders.map(({ contact: _c, email: _e, ownerEmail: _oe, ...pub }) => ({
      ...pub,
      contact: '',
    })),
    savedAt: Date.now(),
  };

  // Write tiny text-only site metadata synchronously to localStorage for instant frame-0 branding
  try {
    const slimSite: Partial<SiteConfig> = { ...safeSnapshot.siteConfig };
    if (slimSite.heroImage && slimSite.heroImage.length > 50_000) {
      delete slimSite.heroImage;
    }
    window.localStorage.setItem(META_LS_KEY, JSON.stringify({ siteConfig: slimSite, savedAt: Date.now() }));
  } catch {
    // Ignore localStorage quota issues
  }

  const db = await openCacheDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(safeSnapshot, IDB_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      try {
        db.close();
      } catch {
        // ignore
      }
      resolve();
    }
  });
}

export function readSyncSiteMetaCache(): Partial<SiteConfig> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(META_LS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { siteConfig?: Partial<SiteConfig> };
    return parsed?.siteConfig && typeof parsed.siteConfig === 'object' ? parsed.siteConfig : null;
  } catch {
    return null;
  }
}
