'use client';

import { useState, useEffect } from 'react';
import { toggleReaction, addComment } from '../actions';

export default function EngagementClient({ 
  type, 
  id, 
  initialComments, 
  initialLikes, 
  initialDislikes, 
  currentUserReaction: initialReaction,
  isAuthed 
}) {
  // Ensure we never start with negative or null
  const [likes, setLikes] = useState(Math.max(0, initialLikes || 0));
  const [dislikes, setDislikes] = useState(Math.max(0, initialDislikes || 0));
  const [userReaction, setUserReaction] = useState(initialReaction);
  const [comments, setComments] = useState(initialComments || []);
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync if props change (e.g. after a revalidatePath)
  useEffect(() => {
    setLikes(Math.max(0, initialLikes || 0));
    setDislikes(Math.max(0, initialDislikes || 0));
    setUserReaction(initialReaction);
    setComments(initialComments || []);
  }, [initialLikes, initialDislikes, initialReaction, initialComments]);

  const handleReaction = async (newType) => {
    if (!isAuthed) return;
    
    // Optimistic Update
    const oldReaction = userReaction;
    const oldLikes = likes;
    const oldDislikes = dislikes;

    if (userReaction === newType) {
      // Removing reaction (Toggle Off)
      setUserReaction(null);
      if (newType === 'like') setLikes(l => Math.max(0, l - 1));
      if (newType === 'dislike') setDislikes(d => Math.max(0, d - 1));
    } else {
      // Switching or Adding reaction (Enforce One Choice)
      if (userReaction === 'like') setLikes(l => Math.max(0, l - 1));
      if (userReaction === 'dislike') setDislikes(d => Math.max(0, d - 1));
      
      setUserReaction(newType);
      if (newType === 'like') setLikes(l => l + 1);
      if (newType === 'dislike') setDislikes(d => d + 1);
    }

    try {
      const result = await toggleReaction({ 
        type: newType, 
        articleId: type === 'article' ? id : undefined,
        reviewId: type === 'review' ? id : undefined,
        collectionId: type === 'collection' ? id : undefined,
        path: window.location.pathname
      });
      if (result && result.counts) {
        setLikes(Math.max(0, result.counts.likes));
        setDislikes(Math.max(0, result.counts.dislikes));
      }
    } catch (err) {
      // Rollback on error
      setLikes(oldLikes);
      setDislikes(oldDislikes);
      setUserReaction(oldReaction);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!isAuthed || !commentText.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const result = await addComment({ 
        content: commentText,
        articleId: type === 'article' ? id : undefined,
        reviewId: type === 'review' ? id : undefined,
        collectionId: type === 'collection' ? id : undefined,
        path: window.location.pathname
      });
      if (result && result.success) {
        setComments([result.data, ...comments]);
        setCommentText('');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="engagement-section" style={{ marginTop: '2rem', borderTop: '1px solid #333', paddingTop: '2rem' }}>
      <div className="reactions" style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '2rem' }}>
        <button 
          className={`reaction-btn ${userReaction === 'like' ? 'active' : ''}`}
          onClick={() => handleReaction('like')}
          disabled={!isAuthed}
          style={{
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            border: '1px solid #444',
            background: userReaction === 'like' ? 'rgba(255,255,255,0.2)' : '#222',
            color: 'white',
            cursor: isAuthed ? 'pointer' : 'not-allowed',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          <span style={{ fontSize: '20px' }}>👍</span> {likes}
        </button>

        <button 
          className={`reaction-btn ${userReaction === 'dislike' ? 'active' : ''}`}
          onClick={() => handleReaction('dislike')}
          disabled={!isAuthed}
          style={{
            padding: '0.5rem 1rem',
            borderRadius: '8px',
            border: '1px solid #444',
            background: userReaction === 'dislike' ? 'rgba(255,255,255,0.2)' : '#222',
            color: 'white',
            cursor: isAuthed ? 'pointer' : 'not-allowed',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          <span style={{ fontSize: '20px' }}>👎</span> {dislikes}
        </button>

        {!isAuthed && <span style={{ color: '#888', fontSize: '0.9rem' }}>Log in to react</span>}
      </div>

      <div className="comments-section">
        <h3>Comments ({comments.length})</h3>
        
        {isAuthed ? (
          <form onSubmit={handleComment} style={{ marginBottom: '2rem' }}>
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a comment..."
              style={{
                width: '100%',
                padding: '1rem',
                borderRadius: '8px',
                background: '#111',
                border: '1px solid #333',
                color: 'white',
                minHeight: '100px',
                marginBottom: '1rem'
              }}
            />
            <button 
              type="submit" 
              disabled={isSubmitting}
              style={{
                padding: '0.5rem 2rem',
                borderRadius: '8px',
                background: '#0070f3',
                color: 'white',
                border: 'none',
                cursor: isSubmitting ? 'not-allowed' : 'pointer'
              }}
            >
              {isSubmitting ? 'Posting...' : 'Post Comment'}
            </button>
          </form>
        ) : (
          <p style={{ color: '#888', marginBottom: '2rem' }}>Log in to leave a comment.</p>
        )}

        <div className="comments-list" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {comments.map((comment) => (
            <div key={comment.id} style={{ background: '#111', padding: '1rem', borderRadius: '8px', border: '1px solid #222' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <strong style={{ color: '#0070f3' }}>{comment.author?.username || 'Anonymous'}</strong>
                <span style={{ color: '#666', fontSize: '0.8rem' }}>
                  {new Date(comment.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p style={{ margin: 0, color: '#ccc' }}>{comment.content}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
