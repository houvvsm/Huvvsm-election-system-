const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Securely hosts your frontend code from the public folder

// XAMPP MySQL Connection Pool Configuration
const db = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'voting_system',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Verify connection on boot
db.getConnection((err, connection) => {
    if (err) {
        console.error('❌ Database connection failed: ', err.message);
    } else {
        console.log('✅ Connected seamlessly to phpMyAdmin MySQL Database!');
        connection.release();
    }
});

// ==========================================
// 1) API DES CANDIDATS: Fetch all entries
// ==========================================
app.get('/api/candidates', (req, res) => {
    const sql = 'SELECT id, name, photo, program FROM candidates';
    db.query(sql, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Database error fetching candidates.' });
        }
        res.json(results);
    });
});

// ==========================================
// 2) API DE VOTE: Secure voting pipeline
// ==========================================
app.post('/api/vote', (req, res) => {
    const { student_id, candidate_id } = req.body;

    // Field validation
    if (!student_id || !candidate_id) {
        return res.status(400).json({ error: 'L\'identifiant étudiant et le candidat sont requis.' });
    }

    // Integrity Rule: Check if the student ID has already cast a ballot
    const checkUserSql = 'SELECT * FROM votes WHERE student_id = ?';
    db.query(checkUserSql, [student_id], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Database verification error.' });
        }

        if (results.length > 0) {
            return res.status(400).json({ error: 'Vous avez déjà voté ! Un seul vote par étudiant.' });
        }

        // Insert the unique vote record
        const insertVoteSql = 'INSERT INTO votes (student_id, candidate_id) VALUES (?, ?)';
        db.query(insertVoteSql, [student_id, candidate_id], (err) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: 'Failed to record vote.' });
            }

            // Dynamically increment candidate total metrics counter
            const updateCandidateSql = 'UPDATE candidates SET votes_count = votes_count + 1 WHERE id = ?';
            db.query(updateCandidateSql, [candidate_id], (err) => {
                if (err) {
                    console.error(err);
                    return res.status(500).json({ error: 'Failed to update candidate totals.' });
                }
                res.status(201).json({ success: true, message: 'Votre vote a été enregistré avec succès !' });
            });
        });
    });
});

// ==========================================
// 3) API DES RÉSULTATS: Direct updates tracking
// ==========================================
app.get('/api/results', (req, res) => {
    const sql = 'SELECT id, name, votes_count FROM candidates ORDER BY votes_count DESC';
    db.query(sql, (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Database error fetching scoreboard results.' });
        }
        res.json(results);
    });
});

// Start Server Setup
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 HUVVSM Server running flawlessly on port ${PORT}`);
});