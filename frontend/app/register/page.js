import Link from 'next/link';
import RegisterForm from '../../frontend-components/RegisterForm';

export default function RegisterPage() {
  return (
    <main className="card">
      <h1>Create account</h1>
      <RegisterForm />
      <p className="muted">
        Already have an account? <Link href="/login">Sign in</Link>
      </p>
    </main>
  );
}
