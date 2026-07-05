import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../services/api';
import './Reviews.css';

const CATEGORIES = [
  { key: 'knowledge', label: 'Knowledge' },
  { key: 'communication', label: 'Communication' },
  { key: 'friendliness', label: 'Friendliness' },
  { key: 'punctuality', label: 'Punctuality' }
];

export default function Reviews() {
  const { sessionId, partnerId } = useParams();
  const navigate = useNavigate();
  const [ratings, setRatings] = useState({ knowledge: 5, communication: 5, friendliness: 5, punctuality: 5 });
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const setRating = (key, value) => setRatings({ ...ratings, [key]: value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/reviews', {
        receiver: partnerId,
        session_id: sessionId,
        ...ratings,
        feedback
      });
      setSubmitted(true);
      setTimeout(() => navigate('/sessions'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit review.');
    }
  };

  return (
    <div className="page container review-page">
      <div className="eyebrow">SESSION REVIEW</div>
      <h1>Rate your swap partner</h1>
      <p style={{ margin: '0.5rem 0 2rem' }}>Honest feedback helps everyone find better matches.</p>

      {submitted ? (
        <motion.div className="card" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h3>Thank you! 🎉</h3>
          <p>Your review has been submitted.</p>
        </motion.div>
      ) : (
        <motion.form className="card" onSubmit={handleSubmit} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          {error && <div className="auth-error">{error}</div>}
          {CATEGORIES.map((c) => (
            <div className="form-group" key={c.key}>
              <label className="form-label">{c.label}</label>
              <div className="star-row">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    type="button"
                    key={n}
                    className={`star-btn ${ratings[c.key] >= n ? 'active' : ''}`}
                    onClick={() => setRating(c.key, n)}
                    aria-label={`${n} stars for ${c.label}`}
                  >★</button>
                ))}
              </div>
            </div>
          ))}
          <div className="form-group">
            <label className="form-label">Feedback (optional)</label>
            <textarea rows={4} value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="What went well? What could be better?" />
          </div>
          <button className="btn btn-primary btn-block" type="submit">Submit Review</button>
        </motion.form>
      )}
    </div>
  );
}
