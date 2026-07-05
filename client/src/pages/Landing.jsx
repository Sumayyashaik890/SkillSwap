import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import './Landing.css';

const FLOATING_SKILLS = [
  { label: 'Python', top: '14%', left: '8%', delay: 0, color: 'teach' },
  { label: 'Figma', top: '22%', left: '82%', delay: 0.6, color: 'learn' },
  { label: 'React', top: '68%', left: '6%', delay: 1.1, color: 'learn' },
  { label: 'Guitar', top: '76%', left: '86%', delay: 0.3, color: 'teach' },
  { label: 'AWS', top: '8%', left: '48%', delay: 0.9, color: 'learn' },
  { label: 'Spanish', top: '86%', left: '46%', delay: 1.4, color: 'teach' }
];

const STEPS = [
  { n: '01', title: 'Create your profile', desc: 'Tell the world what you know and what you\'re chasing next.' },
  { n: '02', title: 'List your skills', desc: 'Add what you can teach and what you want to learn.' },
  { n: '03', title: 'Get matched', desc: 'Our engine scores compatibility and surfaces your best swaps.' },
  { n: '04', title: 'Swap & grow', desc: 'Schedule a session, meet, teach, learn, and earn XP.' }
];

const STATS = [
  { value: '40%', label: 'Skill match weight' },
  { value: '100+', label: 'Skills tracked' },
  { value: '8', label: 'Core modules' },
  { value: '0', label: 'Cost to swap' }
];

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.12, duration: 0.6, ease: [0.22, 1, 0.36, 1] }
  })
};

export default function Landing() {
  return (
    <div className="landing">
      {/* ---------------- HERO ---------------- */}
      <section className="hero">
        <div className="hero-gradient" aria-hidden="true"></div>
        <div className="hero-grid-overlay" aria-hidden="true"></div>

        {FLOATING_SKILLS.map((s, i) => (
          <motion.div
            key={s.label}
            className={`floating-chip chip-${s.color}`}
            style={{ top: s.top, left: s.left }}
            initial={{ opacity: 0, y: 0 }}
            animate={{ opacity: 1, y: [0, -18, 0] }}
            transition={{
              opacity: { duration: 0.6, delay: s.delay },
              y: { duration: 5 + i * 0.4, repeat: Infinity, ease: 'easeInOut', delay: s.delay }
            }}
          >
            {s.label}
          </motion.div>
        ))}

        <div className="container hero-inner">
          <motion.div className="eyebrow" initial="hidden" animate="visible" variants={fadeUp} custom={0}>
            NO MONEY · JUST KNOWLEDGE
          </motion.div>

          <motion.h1 initial="hidden" animate="visible" variants={fadeUp} custom={1}>
            Learn any skill<br />by teaching<span className="hero-underline"> what you know.</span>
          </motion.h1>

          <motion.p className="hero-sub" initial="hidden" animate="visible" variants={fadeUp} custom={2}>
            Alice knows Python and wants UI/UX. Bob knows UI/UX and wants Python.
            SkillSwap finds each other automatically — then handles matching,
            scheduling, chat, reviews and gamification, so you can focus on learning.
          </motion.p>

          <motion.div className="hero-cta-row" initial="hidden" animate="visible" variants={fadeUp} custom={3}>
            <Link to="/register" className="btn btn-primary">Start Swapping →</Link>
            <a href="#how-it-works" className="btn btn-outline">See how it works</a>
          </motion.div>

          {/* Signature element: Skill Orbit */}
          <motion.div
            className="skill-orbit"
            initial="hidden" animate="visible" variants={fadeUp} custom={4}
          >
            <div className="orbit-ring">
              <motion.div
                className="orbit-node node-teach"
                animate={{ rotate: 360 }}
                transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
                style={{ transformOrigin: '130px 130px' }}
              >
                <span>Teach</span>
              </motion.div>
              <motion.div
                className="orbit-node node-learn"
                animate={{ rotate: -360 }}
                transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
                style={{ transformOrigin: '130px 130px' }}
              >
                <span>Learn</span>
              </motion.div>
              <div className="orbit-center">⇄</div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ---------------- STATS STRIP ---------------- */}
      <section className="stats-strip">
        <div className="container stats-grid">
          {STATS.map((s, i) => (
            <motion.div
              key={s.label}
              className="stat-item"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ delay: i * 0.1, duration: 0.5 }}
            >
              <div className="stat-value mono">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ---------------- HOW IT WORKS ---------------- */}
      <section id="how-it-works" className="how-section">
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }} transition={{ duration: 0.5 }}
            className="section-heading"
          >
            <div className="eyebrow">THE LOOP</div>
            <h2>Four steps. Zero tuition.</h2>
          </motion.div>

          <div className="steps-grid">
            {STEPS.map((step, i) => (
              <motion.div
                key={step.n}
                className="step-card card"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ delay: i * 0.12, duration: 0.5 }}
              >
                <div className="step-number mono">{step.n}</div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- FINAL CTA ---------------- */}
      <section className="final-cta">
        <div className="container">
          <motion.div
            className="cta-card"
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.6 }}
          >
            <h2>Your next skill is one swap away.</h2>
            <p>Join for free. List what you know. Meet someone who wants it.</p>
            <Link to="/register" className="btn btn-primary">Create your profile →</Link>
          </motion.div>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="container">
          <span>© {new Date().getFullYear()} SkillSwap Marketplace</span>
          <span>Built with React · Node.js · MySQL</span>
        </div>
      </footer>
    </div>
  );
}
