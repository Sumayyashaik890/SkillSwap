import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Dashboard.css';

export default function Dashboard() {
  const { user } = useAuth();
  const [achievements, setAchievements] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [requests, setRequests] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [achRes, notifRes, reqRes, sessRes] = await Promise.all([
          api.get('/leaderboard/mine'),
          api.get('/notifications'),
          api.get('/swap-requests'),
          api.get('/sessions')
        ]);
        setAchievements(achRes.data.achievements);
        setNotifications(notifRes.data.notifications.slice(0, 5));
        setRequests(reqRes.data.requests.filter((r) => r.status === 'pending').slice(0, 4));
        setSessions(sessRes.data.sessions.filter((s) => s.status === 'scheduled').slice(0, 4));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="page container">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <div className="eyebrow">DASHBOARD</div>
        <h1>Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
      </motion.div>

      {loading ? (
        <div className="page-loading"><div className="spinner"></div> Loading your dashboard...</div>
      ) : (
        <>
          <div className="grid grid-4 dash-stats">
            <div className="card stat-card">
              <div className="stat-card-label">XP</div>
              <div className="stat-card-value mono">{achievements?.xp ?? 0}</div>
            </div>
            <div className="card stat-card">
              <div className="stat-card-label">Level</div>
              <div className="stat-card-value mono">{achievements?.level ?? 1}</div>
            </div>
            <div className="card stat-card">
              <div className="stat-card-label">Badges</div>
              <div className="stat-card-value mono">{achievements?.badges?.length ?? 0}</div>
            </div>
            <div className="card stat-card">
              <div className="stat-card-label">Pending Requests</div>
              <div className="stat-card-value mono">{requests.length}</div>
            </div>
          </div>

          <div className="grid grid-2 dash-columns">
            <div className="card">
              <div className="section-title-row">
                <h3>Pending Swap Requests</h3>
                <Link to="/swap-requests" className="btn btn-ghost btn-sm">View all</Link>
              </div>
              {requests.length === 0 ? (
                <p className="dim-text">No pending requests right now.</p>
              ) : (
                <div className="flex flex-col gap-sm">
                  {requests.map((r) => (
                    <div key={r.id} className="card-flat flex items-center justify-between">
                      <div>
                        <strong>{r.sender_name}</strong>
                        <p className="dim-text small">wants to swap {r.teach_skill_name} ↔ {r.learn_skill_name}</p>
                      </div>
                      <span className={`badge badge-${r.status}`}>{r.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card">
              <div className="section-title-row">
                <h3>Upcoming Sessions</h3>
                <Link to="/sessions" className="btn btn-ghost btn-sm">View all</Link>
              </div>
              {sessions.length === 0 ? (
                <p className="dim-text">No sessions scheduled yet.</p>
              ) : (
                <div className="flex flex-col gap-sm">
                  {sessions.map((s) => (
                    <div key={s.id} className="card-flat flex items-center justify-between">
                      <div>
                        <strong>{s.teach_skill_name} ↔ {s.learn_skill_name}</strong>
                        <p className="dim-text small">{s.date} at {s.time?.slice(0,5)} · {s.mode}</p>
                      </div>
                      <span className="badge badge-accepted">scheduled</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <div className="section-title-row"><h3>Recent Notifications</h3></div>
            {notifications.length === 0 ? (
              <p className="dim-text">You're all caught up.</p>
            ) : (
              <div className="flex flex-col gap-sm">
                {notifications.map((n) => (
                  <div key={n.id} className="notif-row">
                    <div>
                      <strong>{n.title}</strong>
                      <p className="dim-text small">{n.message}</p>
                    </div>
                    {n.status === 'unread' && <span className="unread-dot"></span>}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="dash-quick-links">
            <Link to="/skills" className="btn btn-teach">Manage Skills</Link>
            <Link to="/recommendations" className="btn btn-primary">Find Matches</Link>
            <Link to="/profile" className="btn btn-outline">Edit Profile</Link>
          </div>
        </>
      )}
    </div>
  );
}
