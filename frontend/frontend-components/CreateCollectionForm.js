'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';

const emptyItem = () => ({ name: '', category: 'other', series: '', brand: '', notes: '' });

export default function CreateCollectionForm() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [items, setItems] = useState([emptyItem()]);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  const canSubmit = useMemo(() => title.trim().length > 0 && items.every((it) => it.name.trim().length > 0), [title, items]);

  function updateItem(index, patch) {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, ...patch } : it)));
  }

  function addItem() {
    setItems((prev) => [...prev, emptyItem()]);
  }

  function removeItem(index) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);

    try {
      const res = await fetch('/api/collections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, items }),
      });

      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(payload?.error || 'Failed to create collection');
      }

      const created = payload?.data?.attributes ?? payload?.data;
      const slug = created?.slug;
      router.push(slug ? `/collections/${slug}` : '/collections');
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
        Title
        <input value={title} onChange={(e) => setTitle(e.target.value)} required />
      </label>
      <label>
        Description
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} />
      </label>

      <div className="card">
        <h3>Items</h3>
        {items.map((item, idx) => (
          <div key={idx} className="card">
            <label>
              Item name
              <input value={item.name} onChange={(e) => updateItem(idx, { name: e.target.value })} required />
            </label>
            <label>
              Category
              <select value={item.category} onChange={(e) => updateItem(idx, { category: e.target.value })}>
                <option value="toy">toy</option>
                <option value="gundam">gundam</option>
                <option value="anime-figure">anime-figure</option>
                <option value="model-kit">model-kit</option>
                <option value="other">other</option>
              </select>
            </label>
            <label>
              Series (optional)
              <input value={item.series} onChange={(e) => updateItem(idx, { series: e.target.value })} />
            </label>
            <label>
              Brand (optional)
              <input value={item.brand} onChange={(e) => updateItem(idx, { brand: e.target.value })} />
            </label>
            <label>
              Notes
              <textarea value={item.notes} onChange={(e) => updateItem(idx, { notes: e.target.value })} />
            </label>
            {items.length > 1 ? (
              <button type="button" onClick={() => removeItem(idx)}>
                Remove item
              </button>
            ) : null}
          </div>
        ))}
        <button type="button" onClick={addItem}>
          Add another item
        </button>
      </div>

      <button disabled={loading || !canSubmit}>{loading ? 'Posting…' : 'Post collection'}</button>
      {status ? <p className="muted">{status}</p> : null}
    </form>
  );
}
