import Link from 'next/link';
import { getJwtFromCookies } from '../../lib/server-auth';
import { strapiFetch } from '../../lib/strapi';

async function getMe() {
  const token = await getJwtFromCookies();
  if (!token) return null;

  try {
    const payload = await strapiFetch('/api/users/me', { token });
    return payload;
  } catch {
    return null;
  }
}

export default async function AccountPage() {
  const me = await getMe();

  return (
    <main className="card">
      <h1>Account</h1>
      {me ? (
        <>
          <p className="muted">Signed in as {me.username} ({me.email}).</p>
          <p>
            <Link href="/collections/new">Post a collection</Link>
          </p>
          <form action="/api/auth/logout" method="post">
            <button type="submit">Sign out</button>
          </form>
        </>
      ) : (
        <>
          <p className="muted">You are not signed in.</p>
          <p>
            <Link href="/login">Sign in</Link> or <Link href="/register">register</Link>.
          </p>
        </>
      )}
    </main>
  );
}
