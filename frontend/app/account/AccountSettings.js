'use client';

import { useState } from 'react';
import { updateUserProfile } from '../actions';

export default function AccountSettings({ user }) {
  const [username, setUsername] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await updateUserProfile({ username, email, bio });
      if (res.error) {
        setMessage({ type: 'error', text: res.error });
      } else {
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'An unexpected error occurred.' });
    } finally {
      setIsSaving(false);
      // Clear message after 3 seconds
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    }
  };

  return (
    <section className="card" style={{ padding: '32px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <h2 style={{ margin: 0 }}>⚙️ Account Settings</h2>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 20 }}>
        <div style={{ display: 'grid', gap: 8 }}>
          <label htmlFor="username" style={{ fontSize: 14, fontWeight: 500, color: 'rgba(255,255,255,0.7)' }}>Username</label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            className="input"
            style={{
              padding: '12px 16px',
              borderRadius: 8,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#fff',
              fontSize: 15,
              outline: 'none'
            }}
          />
        </div>

        <div style={{ display: 'grid', gap: 8 }}>
          <label htmlFor="email" style={{ fontSize: 14, fontWeight: 500, color: 'rgba(255,255,255,0.7)' }}>Email Address</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="input"
            style={{
              padding: '12px 16px',
              borderRadius: 8,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#fff',
              fontSize: 15,
              outline: 'none'
            }}
          />
        </div>

        <div style={{ display: 'grid', gap: 8 }}>
          <label htmlFor="bio" style={{ fontSize: 14, fontWeight: 500, color: 'rgba(255,255,255,0.7)' }}>Bio</label>
          <textarea
            id="bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell us about your collection hobby..."
            className="input"
            style={{
              padding: '12px 16px',
              borderRadius: 8,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: '#fff',
              fontSize: 15,
              outline: 'none',
              minHeight: 100,
              resize: 'vertical'
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 8 }}>
          <button
            type="submit"
            disabled={isSaving}
            className="btn btn--primary"
            style={{ minWidth: 140 }}
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>

          {message.text && (
            <span style={{
              fontSize: 14,
              color: message.type === 'error' ? '#ff6b6b' : '#51cf66',
              fontWeight: 500
            }}>
              {message.text}
            </span>
          )}
        </div>
      </form>
    </section>
  );
}
