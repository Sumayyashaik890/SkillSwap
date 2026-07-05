import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import api from '../services/api';
import './Skills.css';

const PROFICIENCIES = ['beginner', 'intermediate', 'advanced', 'expert'];

export default function Skills() {
  const [teach, setTeach] = useState([]);
  const [learn, setLearn] = useState([]);
  const [allSkills, setAllSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ skill_name: '', category: 'General', skill_type: 'teach', proficiency: 'beginner' });
  const [message, setMessage] = useState('');

  const loadSkills = async () => {
    const res = await api.get('/skills/mine');
    setTeach(res.data.teach);
    setLearn(res.data.learn);
  };

  useEffect(() => {
    async function load() {
      try {
        const skillsRes = await api.get('/skills');
        setAllSkills(skillsRes.data.skills);
        await loadSkills();
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      await api.post('/skills', form);
      setMessage(`Added "${form.skill_name}" to your ${form.skill_type} list.`);
      setForm({ ...form, skill_name: '' });
      await loadSkills();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Could not add skill.');
    }
  };

  const handleDelete = async (id) => {
    await api.delete(`/skills/${id}`);
    await loadSkills();
  };

  if (loading) return <div className="page-loading"><div className="spinner"></div> Loading skills...</div>;

  return (
    <div className="page container">
      <div className="eyebrow">SKILLS</div>
      <h1>What you teach. What you're chasing.</h1>

      <div className="grid grid-2 skills-layout">
        <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <h3>Add a skill</h3>
          <form onSubmit={handleAdd} className="skill-form">
            <div className="form-group">
              <label className="form-label">Skill name</label>
              <input
                list="skill-suggestions"
                value={form.skill_name}
                onChange={(e) => setForm({ ...form, skill_name: e.target.value })}
                placeholder="e.g. Python, Figma, Guitar"
                required
              />
              <datalist id="skill-suggestions">
                {allSkills.map((s) => <option key={s.id} value={s.skill_name} />)}
              </datalist>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Category</label>
                <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Programming" />
              </div>
              <div className="form-group">
                <label className="form-label">Proficiency</label>
                <select value={form.proficiency} onChange={(e) => setForm({ ...form, proficiency: e.target.value })}>
                  {PROFICIENCIES.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>
            <div className="type-toggle">
              <button
                type="button"
                className={`toggle-btn ${form.skill_type === 'teach' ? 'active-teach' : ''}`}
                onClick={() => setForm({ ...form, skill_type: 'teach' })}
              >I can teach this</button>
              <button
                type="button"
                className={`toggle-btn ${form.skill_type === 'learn' ? 'active-learn' : ''}`}
                onClick={() => setForm({ ...form, skill_type: 'learn' })}
              >I want to learn this</button>
            </div>
            {message && <p className="success-text" style={{ marginTop: '0.8rem' }}>{message}</p>}
            <button className="btn btn-primary btn-block" type="submit" style={{ marginTop: '1.2rem' }}>Add Skill</button>
          </form>
        </motion.div>

        <div className="flex flex-col gap-md">
          <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <h3>I can teach <span className="badge badge-teach">{teach.length}</span></h3>
            <div className="skill-chip-list">
              {teach.length === 0 && <p className="dim-text">Nothing yet — add a skill you can teach.</p>}
              {teach.map((s) => (
                <div key={s.id} className="skill-chip chip-teach-solid">
                  <span>{s.skill_name}</span>
                  <em>{s.proficiency}</em>
                  <button onClick={() => handleDelete(s.id)} aria-label="Remove skill">×</button>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div className="card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <h3>I want to learn <span className="badge badge-learn">{learn.length}</span></h3>
            <div className="skill-chip-list">
              {learn.length === 0 && <p className="dim-text">Nothing yet — add a skill you want to learn.</p>}
              {learn.map((s) => (
                <div key={s.id} className="skill-chip chip-learn-solid">
                  <span>{s.skill_name}</span>
                  <em>{s.proficiency}</em>
                  <button onClick={() => handleDelete(s.id)} aria-label="Remove skill">×</button>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
