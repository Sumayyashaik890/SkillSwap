-- ============================================================
-- SkillSwap Marketplace — MySQL Schema
-- Run:  mysql -u root -p < schema.sql
-- ============================================================

DROP DATABASE IF EXISTS skillswap;
CREATE DATABASE skillswap CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE skillswap;

-- ------------------------------------------------------------
-- 1. USERS
-- ------------------------------------------------------------
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  photo VARCHAR(255) DEFAULT NULL,
  bio TEXT,
  location VARCHAR(120),
  experience_level ENUM('beginner','intermediate','advanced','expert') DEFAULT 'beginner',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 2. USER PROFILE
-- ------------------------------------------------------------
CREATE TABLE user_profiles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  college VARCHAR(150),
  profession VARCHAR(150),
  timezone VARCHAR(60) DEFAULT 'Asia/Kolkata',
  languages VARCHAR(255),
  availability VARCHAR(255),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 3. SKILLS
-- ------------------------------------------------------------
CREATE TABLE skills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  skill_name VARCHAR(100) NOT NULL UNIQUE,
  category VARCHAR(80) DEFAULT 'General'
) ENGINE=InnoDB;

CREATE TABLE user_skills (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  skill_id INT NOT NULL,
  skill_type ENUM('teach','learn') NOT NULL,
  proficiency ENUM('beginner','intermediate','advanced','expert') DEFAULT 'beginner',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_skill_type (user_id, skill_id, skill_type)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 4. SWAP REQUESTS
-- ------------------------------------------------------------
CREATE TABLE swap_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sender INT NOT NULL,
  receiver INT NOT NULL,
  teach_skill INT NOT NULL,
  learn_skill INT NOT NULL,
  message TEXT,
  status ENUM('pending','accepted','rejected','completed') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sender) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (receiver) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (teach_skill) REFERENCES skills(id),
  FOREIGN KEY (learn_skill) REFERENCES skills(id)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 5. SESSIONS
-- ------------------------------------------------------------
CREATE TABLE sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  request_id INT NOT NULL,
  date DATE NOT NULL,
  time TIME NOT NULL,
  duration INT DEFAULT 60,
  mode ENUM('online','offline') DEFAULT 'online',
  meeting_link VARCHAR(255),
  status ENUM('scheduled','completed','cancelled') DEFAULT 'scheduled',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (request_id) REFERENCES swap_requests(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 6. NOTIFICATIONS
-- ------------------------------------------------------------
CREATE TABLE notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(150) NOT NULL,
  message TEXT,
  status ENUM('unread','read') DEFAULT 'unread',
  time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 7. MESSAGES (Chat)
-- ------------------------------------------------------------
CREATE TABLE messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_id INT NOT NULL,
  sender INT NOT NULL,
  receiver INT NOT NULL,
  message TEXT NOT NULL,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE,
  FOREIGN KEY (sender) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (receiver) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 8. REVIEWS
-- ------------------------------------------------------------
CREATE TABLE reviews (
  id INT AUTO_INCREMENT PRIMARY KEY,
  reviewer INT NOT NULL,
  receiver INT NOT NULL,
  session_id INT NOT NULL,
  knowledge INT CHECK (knowledge BETWEEN 1 AND 5),
  communication INT CHECK (communication BETWEEN 1 AND 5),
  friendliness INT CHECK (friendliness BETWEEN 1 AND 5),
  punctuality INT CHECK (punctuality BETWEEN 1 AND 5),
  rating DECIMAL(3,2) NOT NULL,
  feedback TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (reviewer) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (receiver) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- 9. ACHIEVEMENTS / GAMIFICATION
-- ------------------------------------------------------------
CREATE TABLE achievements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  badges JSON DEFAULT NULL,
  xp INT DEFAULT 0,
  level INT DEFAULT 1,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- SEED DATA
-- ------------------------------------------------------------
INSERT INTO skills (skill_name, category) VALUES
('Python','Programming'),('React','Programming'),('Machine Learning','Programming'),
('Flutter','Programming'),('AWS','Cloud'),('Docker','Cloud'),
('UI/UX Design','Design'),('Figma','Design'),('Guitar','Music'),
('Photography','Creative'),('Public Speaking','Soft Skills'),('Spanish','Language');

-- ------------------------------------------------------------
-- USEFUL VIEWS
-- ------------------------------------------------------------
CREATE VIEW view_average_ratings AS
SELECT receiver AS user_id, ROUND(AVG(rating),2) AS avg_rating, COUNT(*) AS total_reviews
FROM reviews
GROUP BY receiver;

CREATE VIEW view_leaderboard AS
SELECT u.id, u.name, u.photo, a.xp, a.level, a.badges
FROM users u
JOIN achievements a ON a.user_id = u.id
ORDER BY a.xp DESC;
