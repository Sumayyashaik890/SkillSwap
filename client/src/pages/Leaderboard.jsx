import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Leaderboard.css';

export default function Leaderboard() {
  const { user } = useAuth();
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/leaderboard').then((res) => setLeaders(res.data.leaderboard)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-loading"><div className="spinner"></div> Loading leaderboard...</div>;

  return (
    <div className="page container">
      <div className="eyebrow">GAMIFICATION</div>
      <h1>Leaderboard</h1>
      <p style={{ margin: '0.5rem 0 2rem' }}>+50 XP for teaching · +30 XP for learning · +10 XP for a great review.</p>

      <div className="leaderboard-list">
        {leaders.map((l, i) => (
          <motion.div
            key={l.id}
            className={`card leaderboard-row ${l.id === user.id ? 'is-me' : ''}`}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04 }}
          >
            <div className={`rank-badge ${i < 3 ? 'rank-top' : ''}`}>{i + 1}</div>
            <div className="leaderboard-avatar">{l.name.charAt(0).toUpperCase()}</div>
            <div className="leaderboard-info">
              <strong>{l.name}{l.id === user.id ? ' (you)' : ''}</strong>
              <div className="flex gap-sm" style={{ marginTop: '0.4rem', flexWrap: 'wrap' }}>
                {l.badges.slice(0, 3).map((b) => <span key={b} className="badge badge-neutral">{b}</span>)}
              </div>
            </div>
            <div className="leaderboard-stats">
              <div className="mono leaderboard-xp">{l.xp} XP</div>
              <div className="dim-text small">Level {l.level}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
