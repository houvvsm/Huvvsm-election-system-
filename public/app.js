const API_URL = 'http://localhost:5000/api';

// Cache DOM elements
const candidatesContainer = document.getElementById('candidates-container');
const voteSection = document.getElementById('vote-section');
const selectedCandidateName = document.getElementById('selected-candidate-name');
const selectedCandidateId = document.getElementById('selected-candidate-id');
const voteForm = document.getElementById('vote-form');
const studentIdInput = document.getElementById('student-id');
const messageContainer = document.getElementById('message-container');
const resultsContainer = document.getElementById('results-container');
const cancelVoteBtn = document.getElementById('cancel-vote');

// Load Data on startup
document.addEventListener('DOMContentLoaded', () => {
    fetchCandidates();
    fetchResults();
});

// ==========================================================
// 1) LOAD & DISPLAY CANDIDATES (Clean Event Delegation)
// ==========================================================
async function fetchCandidates() {
    try {
        const res = await fetch(`${API_URL}/candidates`);
        const candidates = await res.json();
        
        // Render markup using data-attributes instead of inline onclick strings
        candidatesContainer.innerHTML = candidates.map(candidate => `
            <div class="card">
                <img src="${candidate.photo}" alt="${candidate.name}">
                <h3>${candidate.name}</h3>
                <p>${candidate.program}</p>
                <button class="btn btn-primary vote-trigger" 
                        data-id="${candidate.id}" 
                        data-name="${candidate.name}">
                    Voter
                </button>
            </div>
        `).join('');

        // Securely bind click events to the newly generated buttons
        document.querySelectorAll('.vote-trigger').forEach(button => {
            button.addEventListener('click', (e) => {
                const id = e.target.getAttribute('data-id');
                const name = e.target.getAttribute('data-name');
                initiateVote(id, name);
            });
        });

    } catch (err) {
        console.error('Error fetching candidates:', err);
    }
}

// ==========================================================
// 2) SELECTION HANDLING ACTIONS
// ==========================================================
function initiateVote(id, name) {
    selectedCandidateId.value = id;
    selectedCandidateName.textContent = name;
    voteSection.classList.remove('hidden');
    
    // Clear out previous system messages gracefully
    messageContainer.className = 'message'; 
    messageContainer.textContent = '';
    
    voteSection.scrollIntoView({ behavior: 'smooth' });
}

cancelVoteBtn.addEventListener('click', () => {
    voteSection.classList.add('hidden');
    voteForm.reset();
});

// ==========================================================
// 3) SUBMIT VOTE PACKAGE TO BACKEND (POST /api/vote)
// ==========================================================
voteForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const voteData = {
        student_id: studentIdInput.value.trim(),
        candidate_id: parseInt(selectedCandidateId.value, 10)
    };

    try {
        // Points cleanly to the static route /api/vote
        const res = await fetch(`${API_URL}/vote`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(voteData)
        });

        const data = await res.json();

        if (!res.ok) {
            // Handle duplicate vote protections (400 Bad Request from backend)
            messageContainer.textContent = data.error || 'Erreur lors du vote.';
            messageContainer.className = 'message msg-error';
        } else {
            // Handle successful voting lifecycle
            messageContainer.textContent = data.message;
            messageContainer.className = 'message msg-success';
            voteForm.reset();
            
            // Instantly refresh the scoreboard grid below
            fetchResults();
            
            // Smoothly hide the voting interaction panel after 3 seconds
            setTimeout(() => { 
                voteSection.classList.add('hidden'); 
            }, 3000);
        }
    } catch (err) {
        messageContainer.textContent = 'Erreur: Impossible de communiquer avec le serveur.';
        messageContainer.className = 'message msg-error';
    }
});

// ==========================================================
// 4) LOAD LIVE SCOREBOARD RESULTS (GET /api/results)
// ==========================================================
async function fetchResults() {
    try {
        const res = await fetch(`${API_URL}/results`);
        const results = await res.json();
        
        resultsContainer.innerHTML = results.map(row => `
            <div class="result-item">
                <span><strong>${row.name}</strong></span>
                <span><strong>${row.votes_count}</strong> suffrage(s)</span>
            </div>
        `).join('');
    } catch (err) {
        console.error('Error fetching scoreboard:', err);
    }
}