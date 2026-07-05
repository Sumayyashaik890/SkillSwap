import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Sessions.css';

export default function Sessions() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const load = async () => {
    const res = await api.get('/sessions');
    setSessions(res.data.sessions);
  };

  useEffect(() => { load().finally(() => setLoading(false)); }, []);

  const complete = async (id) => {
    try {
      await api.put(`/sessions/${id}/complete`);
      setMessage('Session marked complete. XP awarded — leave a review!');
      await load();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not complete session.');
    }
  };

  const cancel = async (id) => {
    await api.put(`/sessions/${id}/cancel`);
    await load();
  };

  if (loading) return <div className="page-loading"><div className="spinner"></div> Loading sessions...</div>;

  return (
    <div className="page container">
      <div className="eyebrow">SESSIONS</div>
      <h1>Your scheduled swaps</h1>
      {message && <p className="success-text" style={{ marginTop: '1rem' }}>{message}</p>}

      {sessions.length === 0 ? (
        <div className="empty-state" style={{ marginTop: '2rem' }}>
          <h3>No sessions yet</h3>
          <p>Accept a swap request and schedule your first session.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-md" style={{ marginTop: '2rem' }}>
          {sessions.map((s, i) => {
            const partnerName = s.sender === user.id ? s.receiver_name : s.sender_name;
            const partnerId = s.sender === user.id ? s.receiver : s.sender;
            return (
              <motion.div key={s.id} className="card session-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <div className="session-info">
                  <strong>Session with {partnerName}</strong>
                  <div className="flex gap-sm" style={{ marginTop: '0.5rem', flexWrap: 'wrap' }}>
                    <span className="badge badge-teach">{s.teach_skill_name}</span>
                    <span className="badge badge-learn">{s.learn_skill_name}</span>
                  </div>
                  <p className="dim-text small" style={{ marginTop: '0.6rem' }}>
                    {s.date} at {s.time?.slice(0,5)} · {s.duration} min · {s.mode}
                    {s.meeting_link && <> · <a href={s.meeting_link} target="_blank" rel="noreferrer" style={{ color: 'var(--primary-light)' }}>Join link</a></>}
                  </p>
                </div>
                <div className="session-actions">
                  <span className={`badge badge-${s.status === 'scheduled' ? 'accepted' : s.status === 'completed' ? 'completed' : 'rejected'}`}>{s.status}</span>
                  <Link to={`/chat/${s.id}/${partnerId}`} className="btn btn-outline btn-sm">Chat</Link>
                  {s.status === 'scheduled' && (
                    <>
                      <button className="btn btn-learn btn-sm" onClick={() => complete(s.id)}>Mark Complete</button>
                      <button className="btn btn-danger btn-sm" onClick={() => cancel(s.id)}>Cancel</button>
                    </>
                  )}
                  {s.status === 'completed' && (
                    <Link to={`/reviews/${s.id}/${partnerId}`} className="btn btn-primary btn-sm">Leave Review</Link>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
