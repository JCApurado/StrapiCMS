import Link from 'next/link';
import { redirect } from 'next/navigation';
import { normalizeCollection, strapiFetch } from '../../../../lib/strapi';
import { getJwtFromCookies } from '../../../../lib/server-auth';
import EditCollectionForm from '../../../../frontend-components/EditCollectionForm';

async function getCollectionForEdit(slug) {
  try {
    const jwt = await getJwtFromCookies();
    const [collectionPayload] = await Promise.all([
      strapiFetch(`/api/collections?filters[slug][$eq]=${encodeURIComponent(slug)}&populate[0]=owner&populate[1]=items.image`, { token: jwt }),
    ]);
    
    if (!jwt) return { error: 'Not authenticated' };
    
    const collections = normalizeCollection(collectionPayload);
    const collection = collections[0];
    
    if (!collection) return { error: 'Not found' };
    
    const user = jwt ? await strapiFetch('/api/users/me', { token: jwt }).catch(() => null) : null;
    
    if (!user || collection.owner?.id != user.id) {
      return { error: 'Unauthorized' };
    }
    
    return { collection };
  } catch (e) {
    console.error(e);
    return { error: 'Server error' };
  }
}

export default async function EditCollectionPage({ params }) {
  const { slug } = await params;
  const { collection, error } = await getCollectionForEdit(slug);

  if (error === 'Not authenticated') redirect('/login');
  if (error === 'Unauthorized') {
    return (
      <main className="container card" style={{ marginTop: 40, textAlign: 'center' }}>
        <h2>Unauthorized</h2>
        <p className="muted">You can only edit your own collections.</p>
        <Link href={`/collections/${slug}`} className="btn btn--secondary" style={{ marginTop: 20 }}>
          Back to collection
        </Link>
      </main>
    );
  }
  if (error || !collection) {
    return (
      <main className="container card" style={{ marginTop: 40, textAlign: 'center' }}>
        <h2>Collection not found</h2>
        <Link href="/collections" className="btn btn--secondary" style={{ marginTop: 20 }}>
          Back to collections
        </Link>
      </main>
    );
  }

  return (
    <main className="container" style={{ paddingTop: 24, paddingBottom: 48, maxWidth: 780 }}>
      <div style={{ marginBottom: 28 }}>
        <Link href={`/collections/${slug}`} style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
          ← Back to collection
        </Link>
        <h1>Edit Collection</h1>
      </div>
      
      <EditCollectionForm collection={collection} />
    </main>
  );
}
