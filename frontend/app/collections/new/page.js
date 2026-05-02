import Link from 'next/link';
import { getJwtFromCookies } from '../../../lib/server-auth';
import CreateCollectionForm from '../../../frontend-components/CreateCollectionForm';

export default async function NewCollectionPage() {
  const token = await getJwtFromCookies();

  if (!token) {
    return (
      <main className="card">
        <h1>Post a collection</h1>
        <p className="muted">You need to sign in first.</p>
        <p>
          <Link href="/login">Sign in</Link>
        </p>
      </main>
    );
  }

  return (
    <main className="card">
      <h1>Post a collection</h1>
      <CreateCollectionForm />
    </main>
  );
}
