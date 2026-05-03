'use client'

import { useState, useEffect } from 'react';
import { checkIsBookmarked, toggleBookmark } from '../actions';
import Link from 'next/link';

export default function SaveButton({ itemType, itemId, isLoggedIn }) {
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    if (isLoggedIn && itemId) {
      checkIsBookmarked(itemType, itemId).then(res => {
        setIsSaved(res.isBookmarked);
        setLoading(false);
      }).catch(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [itemType, itemId, isLoggedIn]);

  const handleToggle = async () => {
    if (toggling) return;
    setToggling(true);
    
    // Optimistic UI update
    const previousState = isSaved;
    setIsSaved(!isSaved);
    
    const res = await toggleBookmark(itemType, itemId);
    
    if (res.error) {
      // Revert on error
      setIsSaved(previousState);
      alert(res.error);
    } else {
      setIsSaved(res.isBookmarked);
    }
    setToggling(false);
  };

  if (!isLoggedIn) {
    return (
      <Link href="/login" style={{
        marginLeft: 'auto', padding: '7px 14px', borderRadius: 999,
        border: '1px solid rgba(255,255,255,0.12)',
        background: 'rgba(255,255,255,0.05)',
        color: 'rgba(255,255,255,0.5)', fontSize: 13, textDecoration: 'none',
      }}>
        🔖 Save {itemType === 'article' ? 'article' : 'review'}
      </Link>
    );
  }

  return (
    <button 
      onClick={handleToggle}
      disabled={loading || toggling}
      style={{
        marginLeft: 'auto', padding: '7px 14px', borderRadius: 999,
        border: '1px solid ' + (isSaved ? 'rgba(107,255,132,0.3)' : 'rgba(255,255,255,0.12)'),
        background: isSaved ? 'rgba(107,255,132,0.1)' : 'rgba(255,255,255,0.05)',
        color: isSaved ? '#6bff84' : 'rgba(255,255,255,0.7)', 
        cursor: (loading || toggling) ? 'wait' : 'pointer', fontSize: 13,
        display: 'flex', alignItems: 'center', gap: 6,
        transition: 'all 0.2s',
        opacity: loading ? 0.6 : 1
      }}
    >
      {isSaved ? '🔖 Saved' : `🔖 Save ${itemType === 'article' ? 'article' : 'review'}`}
    </button>
  );
}
