'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function CreateCollectionReviewForm({ collectionId, slug }) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [body, setBody] = useState('');
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      const res = await fetch('/api/collection-reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ collectionId, rating: Number(rating), body }),
      });

      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(payload?.error || 'Failed to post review');
      }

      router.push(`/collections/${slug}`);
      router.refresh();
    } catch (err) {
      setStatus(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card">
      <label>
        Rating (1-5)
        <select value={rating} onChange={(e) => setRating(e.target.value)}>
          <option value={1}>1</option>
          <option value={2}>2</option>
          <option value={3}>3</option>
          <option value={4}>4</option>
          <option value={5}>5</option>
        </select>
      </label>
      <label>
        Review
        <textarea value={body} onChange={(e) => setBody(e.target.value)} required />
      </label>
      <button disabled={loading}>{loading ? 'Posting…' : 'Post review'}</button>
      {status ? <p className="muted">{status}</p> : null}
    </form>
  );
}
