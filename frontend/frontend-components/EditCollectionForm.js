'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState, useRef } from 'react';
import { getMediaUrl } from '../lib/strapi';

export default function EditCollectionForm({ collection }) {
  const router = useRouter();
  const [title, setTitle] = useState(collection.title || '');
  const [description, setDescription] = useState(collection.description || '');
  
  // Format existing items to match our state structure
  const initialItems = (collection.items || []).map(item => ({
    id: item.id,
    imageId: item.image?.id || item.image?.data?.id,
    preview: getMediaUrl(item.image?.url || item.image?.data?.attributes?.url),
    caption: item.caption || '',
    isExisting: true
  }));

  const [items, setItems] = useState(initialItems);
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
      isExisting: false
    }));
    setItems((prev) => [...prev, ...newItems]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function updateCaption(index, caption) {
    setItems((prev) => prev.map((it, i) => (i === index ? { ...it, caption } : it)));
  }

  function removeItem(index) {
    setItems((prev) => {
      const newItems = [...prev];
      if (!newItems[index].isExisting) {
        URL.revokeObjectURL(newItems[index].preview);
      }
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
      // 1. Upload only new images
      setStatus('Uploading new images...');
      const processedItems = await Promise.all(
        items.map(async (item) => {
          if (item.isExisting) {
            return {
              image: item.imageId,
              caption: item.caption,
            };
          }

          const formData = new FormData();
          formData.append('files', item.file);
          
          const res = await fetch('/api/upload', {
            method: 'POST',
            body: formData,
          });

          const data = await res.json().catch(() => ({}));
          if (!res.ok) throw new Error(data.error || 'Failed to upload an image');
          
          const imageId = data[0].id;
          return {
            image: imageId,
            caption: item.caption,
          };
        })
      );

      // 2. Update the collection
      setStatus('Saving changes...');
      const res = await fetch(`/api/collections/${collection.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          title, 
          description, 
          items: processedItems 
        }),
      });

      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(payload?.error || 'Failed to update collection');
      }

      const updated = payload?.data?.attributes ?? payload?.data;
      const slug = updated?.slug;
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
        <p className="muted" style={{ marginBottom: '1rem' }}>Add or remove images from your collection.</p>
        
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
            Add More Images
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
                  background: 'rgba(239, 68, 68, 0.8)', 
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

      <div style={{ marginTop: '2rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <button disabled={loading || !canSubmit} className="btn btn--primary">
          {loading ? 'Saving…' : 'Save Changes'}
        </button>
        <button type="button" onClick={() => router.back()} disabled={loading} className="btn btn--secondary">
          Cancel
        </button>
        {status ? <p className="muted">{status}</p> : null}
      </div>
    </form>
  );
}
