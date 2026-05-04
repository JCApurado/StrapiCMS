export const dynamic = 'force-dynamic';
import Link from 'next/link';
import { normalizeCollection, strapiFetch, getMediaUrl } from '../../../lib/strapi';
import { getJwtFromCookies } from '../../../lib/server-auth';
import Engagement from '../../components/Engagement';

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  return { title: `${resolvedParams?.slug || 'Collection'} — Hobbyist` };
}

async function getCollectionData(slug) {
  try {
    const jwt = await getJwtFromCookies();
    const [collectionPayload, userRes] = await Promise.all([
      strapiFetch(`/api/collections?filters[slug][$eq]=${encodeURIComponent(slug)}&populate[0]=owner&populate[1]=items.image`, { token: jwt }),
      jwt ? strapiFetch('/api/users/me', { token: jwt }).catch(() => null) : null
    ]);
    
    const collections = normalizeCollection(collectionPayload);
    const collection = collections[0] || null;
    const isOwner = collection && userRes && collection.owner?.id == userRes.id;
    
    return { collection, isLoggedIn: Boolean(jwt), isOwner };
  } catch {
    return { collection: null, isLoggedIn: false, isOwner: false };
  }
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

export default async function CollectionDetailPage({ params }) {
  const resolvedParams = await params;
  const { collection: COLLECTION, isLoggedIn: IS_LOGGED_IN, isOwner: IS_OWNER } = await getCollectionData(resolvedParams.slug);

  if (!COLLECTION) {
    return (
      <main className="container card" style={{ paddingTop: 24, paddingBottom: 48, maxWidth: 780 }}>
        <Link href="/collections" style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 28 }}>
          ← All Collections
        </Link>
        <h1>Collection not found</h1>
        <p className="muted">This collection does not exist or has not been published yet.</p>
      </main>
    );
  }

  const galleryItems = Array.isArray(COLLECTION.items) ? COLLECTION.items : [];

  return (
    <main className="container" style={{ paddingTop: 24, paddingBottom: 48, maxWidth: 780 }}>

      {/* Back link */}
      <Link href="/collections" style={{
        fontSize: 13, color: 'rgba(255,255,255,0.45)',
        display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 28,
      }}>
        ← All Collections
      </Link>

      {/* Collection Header */}
      <div style={{ marginBottom: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div style={{
            width: 44, height: 44, borderRadius: '50%',
            background: 'rgba(255,255,255,0.10)',
            border: '1px solid rgba(255,255,255,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: 16, flexShrink: 0,
            color: 'rgba(255,255,255,0.8)',
          }}>
            {COLLECTION.owner?.username?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: 15 }}>{COLLECTION.owner?.username || 'user'}</div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', display: 'flex', alignItems: 'center', gap: 12 }}>
              <span>{formatDate(COLLECTION.publishedAt)} · {galleryItems.length} photos</span>
              {IS_OWNER && (
                <Link href={`/collections/${resolvedParams.slug}/edit`} style={{ color: '#f5c542', fontWeight: 600, textDecoration: 'none' }}>
                  Edit Collection
                </Link>
              )}
            </div>
          </div>
        </div>

        <h1 style={{ fontSize: 'clamp(28px, 4vw, 36px)', marginBottom: 12 }}>
          {COLLECTION.title}
        </h1>
        {COLLECTION.description && (
          <p className="muted" style={{ fontSize: 16, lineHeight: 1.6 }}>{COLLECTION.description}</p>
        )}
      </div>

      {/* Gallery List */}
      <div style={{ display: 'grid', gap: 32 }}>
        {galleryItems.map((item, i) => (
          <div key={item.id || i} className="card" style={{ padding: 0, overflow: 'hidden', background: 'rgba(255,255,255,0.02)' }}>
            <img 
              src={getMediaUrl(item.image?.url)} 
              alt={item.caption || COLLECTION.title}
              style={{ width: '100%', display: 'block', maxHeight: '80vh', objectFit: 'contain', background: 'rgba(0,0,0,0.2)' }}
            />
            {item.caption && (
              <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: 'rgba(255,255,255,0.85)' }}>
                  {item.caption}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Interaction Section */}
      <Engagement 
        type="collection" 
        id={COLLECTION.documentId || COLLECTION.id} 
        likesCount={COLLECTION.likesCount} 
        dislikesCount={COLLECTION.dislikesCount} 
      />
    </main>
  );
}
