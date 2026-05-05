'use client';

import { useState, useEffect } from 'react';
import { addComment } from '../actions';

export default function EngagementClient({ 
  type, 
  id, 
  initialComments, 
  isAuthed 
}) {
  const [comments, setComments] = useState(initialComments || []);
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync if props change (e.g. after a revalidatePath)
  useEffect(() => {
    setComments(initialComments || []);
  }, [initialComments]);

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
