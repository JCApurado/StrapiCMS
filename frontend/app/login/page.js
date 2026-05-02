import Link from 'next/link';
import LoginForm from '../../frontend-components/LoginForm';

export default function LoginPage() {
  return (
    <main className="card">
      <h1>Sign in</h1>
      <LoginForm />
      <p className="muted">
        No account? <Link href="/register">Register</Link>
      </p>
    </main>
  );
}
