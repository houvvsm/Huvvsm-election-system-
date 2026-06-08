# 🗳️ HUVVSM ELECTION — Système de Vote Électronique

A sleek, responsive, and highly secure Full-Stack Electronic Voting System built as a practical examination project for the **MIAGE** program. The application replaces traditional paper-based voting systems with a modern architecture that enforces data integrity and provides real-time ballot metrics.

---

## 🎓 Context & Academic Scope

* **Institution:** MIAGE Casa Établissement Privé
* **Academic Year:** 2025/2026
* **Curriculum Year:** 2e Année
* **Module:** Programmation Client-Serveur (Proposition 2)
* **Project Type:** Practical Examination (Examen de Fin de Cursus de Formation Pratique)
* **Time Constraint:** 1h30

### 📋 Core Objectives
The administration of an educational institution wanted to modernize the annual election of class representatives. This system ensures:
1. **Candidate Transparency:** Dynamic rendering of candidates, profiles, and manifestos.
2. **Voting Integrity:** Strict enforcement of the **"Vote Only Once"** constraint per student.
3. **Instant Auditing:** A real-time, order-sorted live results dashboard fed by secure API aggregations.

---

## 🛠️ Technological Stack

This project was built from scratch respecting the exact constraints of the exam specification, wrapped in a premium **HUVVSM signature cyberpunk design system**:

* **Frontend:** Semantic HTML5, CSS3 Custom Properties (Variables, Aurora Mesh Gradients, Glassmorphism), and Vanilla JavaScript (Asynchronous Fetch API, modern Event Listeners).
* **Backend:** Node.js, Express.js REST API framework.
* **Database:** MySQL relational database managed via XAMPP (phpMyAdmin) featuring strict relational integrity and table constraints.
* **Environment Management:** `dotenv` configuration pattern.

---

## 🚀 Environment Setup & Installation

### 1. Database Configuration (XAMPP / phpMyAdmin)
1. Start your **XAMPP Control Panel** and activate the **Apache** and **MySQL** services.
2. Open your browser and navigate to `http://localhost/phpmyadmin/`.
3. Create a new database named `voting_system`.
4. Go to the **SQL** tab and execute the following script to instantiate tables and seed dummy candidates:

```sql
CREATE TABLE candidates (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    photo VARCHAR(255) DEFAULT 'default.png',
    program TEXT NOT NULL,
    votes_count INT DEFAULT 0
);

CREATE TABLE votes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id VARCHAR(50) UNIQUE NOT NULL,
    candidate_id INT,
    voted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (candidate_id) REFERENCES candidates(id)
);

INSERT INTO candidates (name, photo, program) VALUES 
('Alice Smith', '[https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150](https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150)', 'Enabling digital-first campuses and better student infrastructure.'),
('Bob Jones', '[https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150](https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150)', 'Expanding technical labs and 24/7 library access options.');