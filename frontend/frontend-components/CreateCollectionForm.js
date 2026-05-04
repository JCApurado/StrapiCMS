'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState, useRef } from 'react';

export default function CreateCollectionForm() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const canSubmit = useMemo(() => title.trim().length > 0 && items.length > 0, [title, items]);

  function onFileChange(e) {
    const files = Array.from(e.target.files);
    const newItems = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      caption: '',
    }));
    setItems((prev) => [...prev, ...newItems]);
    // Reset file input so same files can be selected again if needed
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function updateCaption(index, caption) {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, caption } : it)));
  }

  function removeItem(index) {
    setItems((prev) => {
      const newItems = [...prev];
      URL.revokeObjectURL(newItems[index].preview);
      newItems.splice(index, 1);
      return newItems;
    });
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (!canSubmit) return;
    setLoading(true);
    setStatus(null);

    try {
      // 1. Upload all images first
      setStatus('Uploading images...');
      const uploadedItems = await Promise.all(
        items.map(async (item) => {
          const formData = new FormData();
          formData.append('files', item.file);
          
          const res = await fetch('/api/upload', {
            method: 'POST',
            body: formData,
          });

          const data = await res.json().catch(() => ({}));

          if (!res.ok) {
            throw new Error(data.error || 'Failed to upload an image');
          }
          
          const imageId = data[0].id;
          
          return {
            image: imageId,
            caption: item.caption,
          };
        })
      );

      // 2. Create the collection
      setStatus('Creating collection...');
      const res = await fetch('/api/collections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          title, 
          description, 
          items: uploadedItems 
        }),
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
        <input 
          value={title} 
          onChange={(e) => setTitle(e.target.value)} 
          placeholder="Name your collection"
          required 
        />
      </label>
      <label>
        Description
        <textarea 
          value={description} 
          onChange={(e) => setDescription(e.target.value)} 
          placeholder="What is this collection about?"
          rows={3}
        />
      </label>

      <div className="card" style={{ marginTop: '1rem' }}>
        <h3>Gallery</h3>
        <p className="muted" style={{ marginBottom: '1rem' }}>Upload images of your collection. Each can have an optional caption.</p>
        
        <div style={{ marginBottom: '1.5rem' }}>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={onFileChange}
            ref={fileInputRef}
            style={{ display: 'none' }}
            id="image-upload"
          />
          <label htmlFor="image-upload" className="btn btn--secondary" style={{ cursor: 'pointer', display: 'inline-block' }}>
            Add Images
          </label>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
          {items.map((item, idx) => (
            <div key={idx} className="card" style={{ padding: '0.5rem', position: 'relative' }}>
              <img 
                src={item.preview} 
                alt="Preview" 
                style={{ width: '100%', aspectRatio: '1/1', objectFit: 'cover', borderRadius: '4px' }} 
              />
              <textarea
                value={item.caption}
                onChange={(e) => updateCaption(idx, e.target.value)}
                placeholder="Add an optional caption..."
                rows={2}
                style={{ marginTop: '0.5rem', width: '100%', fontSize: '0.85rem' }}
              />
              <button 
                type="button" 
                onClick={() => removeItem(idx)}
                style={{ 
                  position: 'absolute', 
                  top: '10px', 
                  right: '10px', 
                  background: 'rgba(0,0,0,0.6)', 
                  color: 'white', 
                  border: 'none', 
                  borderRadius: '50%', 
                  width: '24px', 
                  height: '24px', 
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: '2rem' }}>
        <button disabled={loading || !canSubmit} className="btn">
          {loading ? 'Posting…' : 'Post collection'}
        </button>
        {status ? <p className="muted" style={{ marginTop: '0.5rem' }}>{status}</p> : null}
      </div>
    </form>
  );
}
