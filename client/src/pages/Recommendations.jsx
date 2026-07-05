import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';
import './Recommendations.css';

export default function Recommendations() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sendingId, setSendingId] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get('/recommendations');
        setMatches(res.data.matches);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleRequest = async (match) => {
    setSendingId(match.user.id);
    setMessage('');
    try {
      // Backend expects skill ids; we don't have them directly here so we fetch user's skills quickly.
      const mySkillsRes = await api.get('/skills/mine');
      const theirSkillsRes = await api.get(`/skills/user/${match.user.id}`);

      const teachSkillName = match.theyLearnFromYou[0];
      const learnSkillName = match.theyTeach[0];

      const teachSkill = mySkillsRes.data.teach.find((s) => s.skill_name === teachSkillName);
      const learnSkill = theirSkillsRes.data.teach.find((s) => s.skill_name === learnSkillName);

      if (!teachSkill || !learnSkill) {
        setMessage('Could not determine matching skill ids. Try refreshing your skills.');
        return;
      }

      await api.post('/swap-requests', {
        receiver: match.user.id,
        teach_skill: teachSkill.skill_id,
        learn_skill: learnSkill.skill_id,
        message: `Hi ${match.user.name}, I'd love to swap ${teachSkillName} for ${learnSkillName}!`
      });
      setMessage(`Swap request sent to ${match.user.name}!`);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not send request.');
    } finally {
      setSendingId(null);
    }
  };

  return (
    <div className="page container">
      <div className="eyebrow">RECOMMENDATION ENGINE</div>
      <h1>People worth swapping with</h1>
      <p style={{ marginTop: '0.6rem', maxWidth: 620 }}>
        Scored on skill match, experience level, availability, location and ratings.
        Anything above 80 is a great fit.
      </p>

      {message && <p className="success-text" style={{ marginTop: '1rem' }}>{message}</p>}

      {loading ? (
        <div className="page-loading"><div className="spinner"></div> Calculating matches...</div>
      ) : matches.length === 0 ? (
        <div className="empty-state" style={{ marginTop: '2rem' }}>
          <h3>No matches yet</h3>
          <p>Add skills you can teach and skills you want to learn to get matched.</p>
        </div>
      ) : (
        <div className="grid grid-3 match-grid">
          {matches.map((m, i) => (
            <motion.div
              key={m.user.id}
              className="card match-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.4 }}
            >
              <div className="match-score-ring">
                <div className="match-score-value mono">{Math.round(m.score)}</div>
                <div className="match-score-label">score</div>
              </div>
              <h3>{m.user.name}</h3>
              <p className="dim-text small">{m.user.location || 'Location not set'} · {m.user.experience_level}</p>

              {m.mutual && <span className="badge badge-accepted" style={{ marginTop: '0.6rem' }}>Mutual Match</span>}

              <div className="match-skills">
                <div>
                  <span className="form-label">They teach</span>
                  <div className="flex gap-sm" style={{ flexWrap: 'wrap', marginTop: '0.4rem' }}>
                    {m.theyTeach.map((s) => <span key={s} className="badge badge-learn">{s}</span>)}
                  </div>
                </div>
                {m.theyLearnFromYou.length > 0 && (
                  <div style={{ marginTop: '0.8rem' }}>
                    <span className="form-label">They want from you</span>
                    <div className="flex gap-sm" style={{ flexWrap: 'wrap', marginTop: '0.4rem' }}>
                      {m.theyLearnFromYou.map((s) => <span key={s} className="badge badge-teach">{s}</span>)}
                    </div>
                  </div>
                )}
              </div>

              <button
                className="btn btn-primary btn-block"
                style={{ marginTop: '1.4rem' }}
                disabled={sendingId === m.user.id || !m.mutual}
                onClick={() => handleRequest(m)}
                title={!m.mutual ? 'A two-way skill match is required to swap' : ''}
              >
                {sendingId === m.user.id ? 'Sending...' : m.mutual ? 'Send Swap Request' : 'One-way match'}
              </button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
