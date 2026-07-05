import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Profile.css';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [data, setData] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await api.get('/profile');
        setData(res.data);
        setForm({
          name: res.data.user.name,
          bio: res.data.user.bio || '',
          location: res.data.user.location || '',
          experience_level: res.data.user.experience_level,
          college: res.data.profile?.college || '',
          profession: res.data.profile?.profession || '',
          languages: res.data.profile?.languages || '',
          availability: res.data.profile?.availability || ''
        });
        const revRes = await api.get(`/reviews/${res.data.user.id}`);
        setReviews(revRes.data.reviews);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.put('/profile', form);
      setMessage('Profile updated successfully.');
      setEditing(false);
      const updatedUser = { ...user, name: form.name };
      localStorage.setItem('skillswap_user', JSON.stringify(updatedUser));
      setUser(updatedUser);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not update profile.');
    }
  };

  if (loading) return <div className="page-loading"><div className="spinner"></div> Loading profile...</div>;

  return (
    <div className="page container">
      <div className="eyebrow">PROFILE</div>
      <h1>{data.user.name}</h1>
      {message && <p className="success-text" style={{ marginTop: '0.8rem' }}>{message}</p>}

      <div className="grid grid-2 profile-layout">
        <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <div className="section-title-row">
            <h3>Details</h3>
            <button className="btn btn-ghost btn-sm" onClick={() => setEditing(!editing)}>
              {editing ? 'Cancel' : 'Edit'}
            </button>
          </div>

          {!editing ? (
            <div className="profile-details">
              <p><strong>Bio:</strong> {data.user.bio || 'No bio yet.'}</p>
              <p><strong>Location:</strong> {data.user.location || 'Not set'}</p>
              <p><strong>Experience:</strong> {data.user.experience_level}</p>
              <p><strong>College/Profession:</strong> {data.profile?.college || '—'} / {data.profile?.profession || '—'}</p>
              <p><strong>Languages:</strong> {data.profile?.languages || 'Not set'}</p>
              <p><strong>Availability:</strong> {data.profile?.availability || 'Not set'}</p>
            </div>
          ) : (
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Name</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Bio</label>
                <textarea rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Experience</label>
                  <select value={form.experience_level} onChange={(e) => setForm({ ...form, experience_level: e.target.value })}>
                    {['beginner', 'intermediate', 'advanced', 'expert'].map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">College</label>
                  <input value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Profession</label>
                  <input value={form.profession} onChange={(e) => setForm({ ...form, profession: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Languages</label>
                <input placeholder="English, Hindi" value={form.languages} onChange={(e) => setForm({ ...form, languages: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Availability</label>
                <input placeholder="Weekday evenings, Weekends" value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })} />
              </div>
              <button className="btn btn-primary btn-block" type="submit">Save Changes</button>
            </form>
          )}
        </motion.div>

        <div className="flex flex-col gap-md">
          <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <h3>Reputation</h3>
            <div className="rep-stats">
              <div><div className="mono rep-value">{data.achievements.xp}</div><div className="dim-text small">XP</div></div>
              <div><div className="mono rep-value">{data.achievements.level}</div><div className="dim-text small">Level</div></div>
              <div><div className="mono rep-value">{data.rating.average || '—'}</div><div className="dim-text small">Avg Rating</div></div>
            </div>
            <div className="flex gap-sm" style={{ marginTop: '1rem', flexWrap: 'wrap' }}>
              {data.achievements.badges.map((b) => <span key={b} className="badge badge-neutral">{b}</span>)}
              {data.achievements.badges.length === 0 && <p className="dim-text">No badges yet — complete a session to earn your first one.</p>}
            </div>
          </motion.div>

          <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <h3>Reviews ({reviews.length})</h3>
            {reviews.length === 0 ? (
              <p className="dim-text">No reviews yet.</p>
            ) : (
              <div className="flex flex-col gap-sm">
                {reviews.slice(0, 5).map((r) => (
                  <div key={r.id} className="card-flat">
                    <div className="flex justify-between items-center">
                      <strong>{r.reviewer_name}</strong>
                      <span className="mono">{Number(r.rating).toFixed(1)} ★</span>
                    </div>
                    {r.feedback && <p className="dim-text small" style={{ marginTop: '0.4rem' }}>"{r.feedback}"</p>}
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
