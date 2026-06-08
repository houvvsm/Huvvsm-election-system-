document.addEventListener('DOMContentLoaded', () => {
    // API Route Declarations
    const API_BASE = '/api';
    const ENDPOINTS = {
        candidates: `${API_BASE}/candidates`,
        vote: `${API_BASE}/vote`,
        results: `${API_BASE}/results`
    };

    // DOM Selectors
    const studentIdInput = document.getElementById('studentIdInput');
    const candidatesGrid = document.getElementById('candidatesGrid');
    const resultsList = document.getElementById('resultsList');
    const toast = document.getElementById('toast');

    /**
     * Initializes core interfaces by pulling baseline records
     */
    async function initSystem() {
        await fetchCandidates();
        await fetchLiveResults();
    }

    /**
     * Obtains list of authorized options and draws UI elements
     */
    async function fetchCandidates() {
        try {
            const response = await fetch(ENDPOINTS.candidates);
            if (!response.ok) throw new Error('Failed to synchronize candidate matrix.');
            
            const candidates = await response.json();
            renderCandidates(candidates);
        } catch (error) {
            showNotification(error.message, 'error');
            candidatesGrid.innerHTML = `<div class="loading-state" style="color: #ff0055;">⚠️ Erreur de liaison système.</div>`;
        }
    }

    /**
     * Refreshes the real-time reporting board
     */
    async function fetchLiveResults() {
        try {
            const response = await fetch(ENDPOINTS.results);
            if (!response.ok) throw new Error('Failed to retrieve active metrics.');
            
            const results = await response.json();
            renderResults(results);
        } catch (error) {
            console.error('Metrics Error:', error);
        }
    }

    /**
     * Maps candidates array directly to interactive UI components
     */
    function renderCandidates(candidates) {
        if (candidates.length === 0) {
            candidatesGrid.innerHTML = `<div class="loading-state">Aucun candidat enregistré.</div>`;
            return;
        }

        candidatesGrid.innerHTML = candidates.map(candidate => `
            <div class="candidate-card">
                <div class="candidate-image-wrapper">
                    <img class="candidate-img" src="${candidate.photo || 'https://via.placeholder.com/150'}" alt="${candidate.name}">
                </div>
                <div class="candidate-info">
                    <h3 class="candidate-name">${escapeHTML(candidate.name)}</h3>
                    <p class="candidate-program">${escapeHTML(candidate.program)}</p>
                    <button class="vote-btn" data-id="${candidate.id}">ÉMETTRE UN VOTE</button>
                </div>
            </div>
        `).join('');

        // Attach transaction handlers to newly created elements
        document.querySelectorAll('.vote-btn').forEach(btn => {
            btn.addEventListener('click', (e) => executeVoteTransaction(e.target.dataset.id));
        });
    }

    /**
     * Constructs and orders the public analytics board
     */
    function renderResults(results) {
        if (results.length === 0) {
            resultsList.innerHTML = `<div class="instruction">Aucune donnée métrique disponible.</div>`;
            return;
        }

        resultsList.innerHTML = results.map((candidate, index) => `
            <div class="result-row">
                <div class="result-meta">
                    <span class="rank-badge">#0${index + 1}</span>
                    <span class="result-name">${escapeHTML(candidate.name)}</span>
                </div>
                <div class="vote-count-display">${candidate.votes_count} VOTE${candidate.votes_count > 1 ? 'S' : ''}</div>
            </div>
        `).join('');
    }

    /**
     * Validates configuration properties and posts ballot data
     */
    async function executeVoteTransaction(candidateId) {
        const studentId = studentIdInput.value.trim();

        if (!studentId) {
            showNotification('AUTHENTICATION ERROR: Un identifiant étudiant valide est requis.', 'error');
            studentIdInput.focus();
            return;
        }

        try {
            const response = await fetch(ENDPOINTS.vote, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ student_id: studentId, candidate_id: parseInt(candidateId) })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Transaction rejetée par la passerelle réseau.');
            }

            showNotification(data.message || 'Bulletin enregistré avec succès.', 'success');
            
            // Clear identity input to secure context for next voter
            studentIdInput.value = '';
            
            // Re-index database stats to sync public views
            await fetchLiveResults();

        } catch (error) {
            showNotification(error.message, 'error');
        }
    }

    /**
     * Display transient confirmation/error system status notices
     */
    function showNotification(message, type = 'success') {
        toast.textContent = message;
        toast.className = `toast ${type}`;
        
        // Brief delay breakout to re-trigger CSS animations
        setTimeout(() => toast.classList.remove('hidden'), 10);

        setTimeout(() => {
            toast.classList.add('hidden');
        }, 4000);
    }

    /**
     * Basic sanitization utility against injection anomalies
     */
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
        );
    }

    // Initialize application
    initSystem();
});
