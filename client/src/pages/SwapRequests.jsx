import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import './SwapRequests.css';

export default function SwapRequests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [scheduling, setScheduling] = useState(null);
  const [scheduleForm, setScheduleForm] = useState({ date: '', time: '', mode: 'online', meeting_link: '' });
  const [message, setMessage] = useState('');

  const load = async () => {
    const res = await api.get('/swap-requests');
    setRequests(res.data.requests);
  };

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, []);

  const respond = async (id, status) => {
    await api.put(`/swap-requests/${id}`, { status });
    await load();
  };

  const submitSchedule = async (e) => {
    e.preventDefault();
    try {
      await api.post('/sessions', { request_id: scheduling.id, ...scheduleForm });
      setMessage('Session scheduled! Check the Sessions tab.');
      setScheduling(null);
      await load();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not schedule session.');
    }
  };

  if (loading) return <div className="page-loading"><div className="spinner"></div> Loading requests...</div>;

  return (
    <div className="page container">
      <div className="eyebrow">SWAP REQUESTS</div>
      <h1>Requests, sent and received</h1>
      {message && <p className="success-text" style={{ marginTop: '1rem' }}>{message}</p>}

      {requests.length === 0 ? (
        <div className="empty-state" style={{ marginTop: '2rem' }}>
          <h3>No swap requests yet</h3>
          <p>Head to Matches to find someone to swap skills with.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-md" style={{ marginTop: '2rem' }}>
          {requests.map((r, i) => {
            const isReceiver = r.receiver === user.id;
            return (
              <motion.div
                key={r.id}
                className="card request-card"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <div className="request-main">
                  <div>
                    <strong>{isReceiver ? r.sender_name : r.receiver_name}</strong>
                    <span className="dim-text small"> {isReceiver ? 'wants to swap with you' : 'received your request'}</span>
                    <div className="flex gap-sm" style={{ marginTop: '0.6rem', flexWrap: 'wrap' }}>
                      <span className="badge badge-teach">Teach: {r.teach_skill_name}</span>
                      <span className="badge badge-learn">Learn: {r.learn_skill_name}</span>
                    </div>
                    {r.message && <p className="dim-text small" style={{ marginTop: '0.6rem' }}>"{r.message}"</p>}
                  </div>
                  <span className={`badge badge-${r.status}`}>{r.status}</span>
                </div>

                <div className="request-actions">
                  {isReceiver && r.status === 'pending' && (
                    <>
                      <button className="btn btn-learn btn-sm" onClick={() => respond(r.id, 'accepted')}>Accept</button>
                      <button className="btn btn-danger btn-sm" onClick={() => respond(r.id, 'rejected')}>Reject</button>
                    </>
                  )}
                  {r.status === 'accepted' && (
                    <button className="btn btn-primary btn-sm" onClick={() => setScheduling(r)}>Schedule Session</button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {scheduling && (
        <div className="modal-overlay" onClick={() => setScheduling(null)}>
          <motion.div
            className="card modal-card"
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <h3>Schedule your session</h3>
            <form onSubmit={submitSchedule}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input type="date" required value={scheduleForm.date} onChange={(e) => setScheduleForm({ ...scheduleForm, date: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Time</label>
                  <input type="time" required value={scheduleForm.time} onChange={(e) => setScheduleForm({ ...scheduleForm, time: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Mode</label>
                <select value={scheduleForm.mode} onChange={(e) => setScheduleForm({ ...scheduleForm, mode: e.target.value })}>
                  <option value="online">Online</option>
                  <option value="offline">Offline</option>
                </select>
              </div>
              {scheduleForm.mode === 'online' && (
                <div className="form-group">
                  <label className="form-label">Meeting link</label>
                  <input placeholder="https://meet.google.com/..." value={scheduleForm.meeting_link} onChange={(e) => setScheduleForm({ ...scheduleForm, meeting_link: e.target.value })} />
                </div>
              )}
              <div className="flex gap-sm" style={{ marginTop: '1rem' }}>
                <button type="button" className="btn btn-outline btn-block" onClick={() => setScheduling(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-block">Confirm</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
