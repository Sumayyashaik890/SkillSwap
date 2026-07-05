import React, { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import './Chat.css';

export default function Chat() {
  const { sessionId, partnerId } = useParams();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  const load = async () => {
    try {
      const res = await api.get(`/messages/${sessionId}`);
      setMessages(res.data.messages);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    load().finally(() => setLoading(false));
    const interval = setInterval(load, 4000);
    return () => clearInterval(interval);
  }, [sessionId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setError('');
    try {
      await api.post('/messages', { session_id: sessionId, receiver: partnerId, message: text });
      setText('');
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not send message.');
    }
  };

  return (
    <div className="page container chat-page">
      <div className="eyebrow">CHAT</div>
      <h1>Session conversation</h1>
      <p style={{ margin: '0.4rem 0 1.5rem' }}>Chat is only available for accepted swaps.</p>

      <div className="chat-window card">
        {loading ? (
          <div className="page-loading"><div className="spinner"></div> Loading messages...</div>
        ) : messages.length === 0 ? (
          <div className="empty-state">
            <p>No messages yet — say hello!</p>
          </div>
        ) : (
          <div className="chat-messages">
            {messages.map((m) => {
              const mine = m.sender === user.id;
              return (
                <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`chat-bubble-row ${mine ? 'mine' : ''}`}>
                  <div className={`chat-bubble ${mine ? 'bubble-mine' : 'bubble-theirs'}`}>
                    {!mine && <span className="chat-sender">{m.sender_name}</span>}
                    <p>{m.message}</p>
                    <span className="chat-time">{new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </motion.div>
              );
            })}
            <div ref={bottomRef}></div>
          </div>
        )}

        {error && <p className="error-text" style={{ padding: '0 1rem' }}>{error}</p>}

        <form className="chat-input-row" onSubmit={send}>
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message..." />
          <button className="btn btn-primary" type="submit">Send</button>
        </form>
      </div>
    </div>
  );
}
