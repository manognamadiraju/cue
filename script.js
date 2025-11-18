// Global State
let state = {
    isAdmin: false,
    userDetails: null,
    questions: [],
    currentQuestion: 0,
    totalScore: 0,
    selectedAnswer: null,
    editingIndex: null,
    adminClickCount: 0,
    adminClickTimer: null,
    api: "http://localhost:8000/api/quiz/submit"

};

const ADMIN_PASSWORD = 'admin123';

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    loadQuestions();
    showScreen('loginScreen');
});

// Screen Management
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

// Admin Access (Triple Click on Version)
function handleAdminClick(event) {
    state.adminClickCount++;
    
    if (state.adminClickTimer) {
        clearTimeout(state.adminClickTimer);
    }
    
    state.adminClickTimer = setTimeout(() => {
        state.adminClickCount = 0;
    }, 500);
    
    if (state.adminClickCount === 3) {
        const password = prompt('Enter admin password:');
        if (password === ADMIN_PASSWORD) {
            state.isAdmin = true;
            state.userDetails = { name: 'Admin' };
            showScreen('homeScreen');
            updateHomeScreen();
        } else if (password) {
            alert('Incorrect password!');
        }
        state.adminClickCount = 0;
    }
}

// User Details Form
function showUserDetailsForm() {
    showScreen('userDetailsScreen');
}

function submitUserDetails(event) {
    event.preventDefault();
    
    const name = document.getElementById('userName').value.trim();
    const email = document.getElementById('userEmail').value.trim();
    const phone = document.getElementById('userPhone').value.trim();
    const linkedin = document.getElementById('userLinkedIn').value.trim();
    
    // Validation
    if (!name) {
        alert('Please enter your name');
        return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert('Please enter a valid email address');
        return;
    }
    
    const phoneRegex = /^[+]?[\d\s\-()]{10,}$/;
    if (!phoneRegex.test(phone)) {
        alert('Please enter a valid phone number (minimum 10 digits)');
        return;
    }
    
    if (linkedin && !linkedin.startsWith('http')) {
        alert('LinkedIn URL must start with http:// or https://');
        return;
    }
    
    state.userDetails = { name, email, phone, linkedin };
    localStorage.setItem('userDetails', JSON.stringify(state.userDetails));
    
    showScreen('homeScreen');
    updateHomeScreen();
}

// Home Screen
function updateHomeScreen() {
    const welcomeText = document.getElementById('welcomeText');
    const userInfoDisplay = document.getElementById('userInfoDisplay');
    const manageQuestionsBtn = document.getElementById('manageQuestionsBtn');
    const viewResultsBtn = document.getElementById('viewResultsBtn');
    const qrCodeBtn = document.getElementById('qrCodeBtn');
    
    if (state.isAdmin) {
        welcomeText.textContent = '👑 Admin Dashboard';
        manageQuestionsBtn.style.display = 'flex';
        viewResultsBtn.style.display = 'flex';
        qrCodeBtn.style.display = 'flex';
        userInfoDisplay.style.display = 'none';
    } else if (state.userDetails) {
        welcomeText.textContent = `👤 Welcome, ${state.userDetails.name}!`;
        manageQuestionsBtn.style.display = 'none';
        viewResultsBtn.style.display = 'none';
        qrCodeBtn.style.display = 'none';
        
        userInfoDisplay.style.display = 'block';
        userInfoDisplay.innerHTML = `
            <h3>Your Information:</h3>
            <p>📧 ${state.userDetails.email}</p>
            <p>📱 ${state.userDetails.phone}</p>
            ${state.userDetails.linkedin ? `<p>💼 LinkedIn: ${state.userDetails.linkedin}</p>` : ''}
        `;
    }
    
    document.getElementById('questionCount').textContent = state.questions.length;
}

function handleLogout() {
    state = {
        isAdmin: false,
        userDetails: null,
        questions: state.questions,
        currentQuestion: 0,
        totalScore: 0,
        selectedAnswer: null,
        editingIndex: null,
        adminClickCount: 0,
        adminClickTimer: null
    };
    localStorage.removeItem('userDetails');
    showScreen('loginScreen');
}

// QR Code
function toggleQRCode() {
    const qrSection = document.getElementById('qrCodeSection');
    const qrImage = document.getElementById('qrCodeImage');
    
    if (qrSection.style.display === 'none' || !qrSection.style.display) {
        const currentUrl = window.location.href;
        qrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(currentUrl)}`;
        qrSection.style.display = 'block';
    } else {
        qrSection.style.display = 'none';
    }
}

// Questions Management
function loadQuestions() {
    const saved = localStorage.getItem('quizQuestions');
    if (saved) {
        state.questions = JSON.parse(saved);
    } else {
        // Default questions with point-based scoring (10 questions)
        state.questions = [
            {
                question: "What's your current monthly marketing budget?",
                options: [
                    { text: "Below ₹25,000", points: 1 },
                    { text: "₹25,000–₹75,000", points: 2 },
                    { text: "₹75,000–₹2,00,000", points: 3 },
                    { text: "Above ₹2,00,000", points: 4 }
                ]
            },
            {
                question: "What do you want to achieve in the next 60 days?",
                options: [
                    { text: "Basic online presence", points: 1 },
                    { text: "Quality leads", points: 2 },
                    { text: "Predictable conversions", points: 3 },
                    { text: "Scale aggressively", points: 4 }
                ]
            },
            {
                question: "How would you rate your current digital presence?",
                options: [
                    { text: "Just starting out", points: 1 },
                    { text: "Basic presence established", points: 2 },
                    { text: "Active on multiple platforms", points: 3 },
                    { text: "Strong digital footprint", points: 4 }
                ]
            },
            {
                question: "What's your primary business goal?",
                options: [
                    { text: "Brand awareness", points: 1 },
                    { text: "Lead generation", points: 2 },
                    { text: "Customer retention", points: 3 },
                    { text: "Revenue growth", points: 4 }
                ]
            },
            {
                question: "How many team members work on marketing?",
                options: [
                    { text: "Just me", points: 1 },
                    { text: "2-3 people", points: 2 },
                    { text: "4-10 people", points: 3 },
                    { text: "More than 10", points: 4 }
                ]
            },
            {
                question: "What's your content creation frequency?",
                options: [
                    { text: "Rarely/Never", points: 1 },
                    { text: "Once a month", points: 2 },
                    { text: "Weekly", points: 3 },
                    { text: "Daily", points: 4 }
                ]
            },
            {
                question: "Do you track your marketing metrics?",
                options: [
                    { text: "No tracking", points: 1 },
                    { text: "Basic metrics only", points: 2 },
                    { text: "Regular monitoring", points: 3 },
                    { text: "Advanced analytics", points: 4 }
                ]
            },
            {
                question: "What's your biggest marketing challenge?",
                options: [
                    { text: "Limited budget", points: 1 },
                    { text: "Lack of expertise", points: 2 },
                    { text: "Time constraints", points: 3 },
                    { text: "Scaling issues", points: 4 }
                ]
            },
            {
                question: "How often do you update your marketing strategy?",
                options: [
                    { text: "Never", points: 1 },
                    { text: "Annually", points: 2 },
                    { text: "Quarterly", points: 3 },
                    { text: "Monthly", points: 4 }
                ]
            },
            {
                question: "What's your target ROI expectation?",
                options: [
                    { text: "Break even", points: 1 },
                    { text: "2x return", points: 2 },
                    { text: "3-5x return", points: 3 },
                    { text: "5x+ return", points: 4 }
                ]
            }
        ];
        saveQuestions();
    }
}

function saveQuestions() {
    localStorage.setItem('quizQuestions', JSON.stringify(state.questions));
}

function renderManageQuestions() {
    renderOptionsForm();
    document.getElementById('totalQuestions').textContent = state.questions.length;
    renderQuestionsList();
}

function renderOptionsForm() {
    const container = document.getElementById('optionsContainer');
    container.innerHTML = '';
    
    for (let i = 0; i < 4; i++) {
        const optionDiv = document.createElement('div');
        optionDiv.className = 'option-input-group';
        
        const currentOption = state.editingIndex !== null && state.questions[state.editingIndex].options[i] 
            ? state.questions[state.editingIndex].options[i] 
            : { text: '', points: i + 1 };
        
        optionDiv.innerHTML = `
            <div style="flex: 1;">
                <div class="option-label-container">
                    <label>Option ${i + 1}</label>
                    <span class="points-label">+${currentOption.points} points</span>
                </div>
                <div class="option-inputs">
                    <input type="text" class="option-text" data-index="${i}" value="${currentOption.text}" placeholder="Option ${i + 1}" required>
                    <input type="number" class="option-points" data-index="${i}" value="${currentOption.points}" min="0" max="100" placeholder="Points" required>
                </div>
            </div>
        `;
        
        container.appendChild(optionDiv);
        
        // Add event listener to update points label
        const pointsInput = optionDiv.querySelector('.option-points');
        const pointsLabel = optionDiv.querySelector('.points-label');
        pointsInput.addEventListener('input', (e) => {
            pointsLabel.textContent = `+${e.target.value} points`;
        });
    }
}

function saveQuestion(event) {
    event.preventDefault();
    
    const questionText = document.getElementById('questionText').value.trim();
    const optionTexts = document.querySelectorAll('.option-text');
    const optionPoints = document.querySelectorAll('.option-points');
    
    const options = [];
    for (let i = 0; i < 4; i++) {
        const text = optionTexts[i].value.trim();
        const points = parseInt(optionPoints[i].value);
        
        if (!text) {
            alert(`Please fill in Option ${i + 1}`);
            return;
        }
        
        options.push({ text, points });
    }
    
    const question = { question: questionText, options };
    
    if (state.editingIndex !== null) {
        state.questions[state.editingIndex] = question;
        state.editingIndex = null;
        document.getElementById('saveQuestionBtn').textContent = 'Add Question';
        document.getElementById('questionFormTitle').textContent = 'Add New Question';
        document.getElementById('cancelEditBtn').style.display = 'none';
    } else {
        state.questions.push(question);
    }
    
    saveQuestions();
    document.getElementById('questionForm').reset();
    renderOptionsForm();
    renderManageQuestions();
}

function editQuestion(index) {
    state.editingIndex = index;
    const question = state.questions[index];
    
    document.getElementById('questionText').value = question.question;
    document.getElementById('saveQuestionBtn').textContent = 'Update Question';
    document.getElementById('questionFormTitle').textContent = 'Edit Question';
    document.getElementById('cancelEditBtn').style.display = 'block';
    
    renderOptionsForm();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function cancelEdit() {
    state.editingIndex = null;
    document.getElementById('questionForm').reset();
    document.getElementById('saveQuestionBtn').textContent = 'Add Question';
    document.getElementById('questionFormTitle').textContent = 'Add New Question';
    document.getElementById('cancelEditBtn').style.display = 'none';
    renderOptionsForm();
}

function deleteQuestion(index) {
    if (confirm('Are you sure you want to delete this question?')) {
        state.questions.splice(index, 1);
        saveQuestions();
        renderManageQuestions();
    }
}

function renderQuestionsList() {
    const container = document.getElementById('questionsList');
    
    if (state.questions.length === 0) {
        container.innerHTML = '<p class="text-gray text-center">No questions yet. Add your first question!</p>';
        return;
    }
    
    container.innerHTML = state.questions.map((q, index) => `
        <div class="question-item">
            <div class="question-header">
                <div class="question-title">${index + 1}. ${q.question}</div>
                <div class="question-actions">
                    <button class="btn-icon btn-edit" onclick="editQuestion(${index})">
                        <svg class="icon-small" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
                        </svg>
                    </button>
                    <button class="btn-icon btn-delete" onclick="deleteQuestion(${index})">
                        <svg class="icon-small" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </button>
                </div>
            </div>
            <div class="options-grid">
                ${q.options.map(opt => `
                    <div class="option-display">
                        <span>${opt.text}</span>
                        <span class="option-points">+${opt.points}</span>
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('');
}

// When showing manage questions screen
document.addEventListener('DOMContentLoaded', () => {
    const observer = new MutationObserver(() => {
        if (document.getElementById('manageQuestionsScreen').classList.contains('active')) {
            renderManageQuestions();
        }
    });
    
    observer.observe(document.getElementById('manageQuestionsScreen'), {
        attributes: true,
        attributeFilter: ['class']
    });
});

// Quiz Functionality
function startQuiz() {
    if (state.questions.length === 0) {
        alert('No questions available. Please contact admin.');
        return;
    }
    
    if (!state.isAdmin && !state.userDetails) {
        alert('Please submit your details first.');
        return;
    }
    
    state.currentQuestion = 0;
    state.totalScore = 0;
    state.selectedAnswer = null;
    
    showScreen('quizScreen');
    renderQuizQuestion();
}

function renderQuizQuestion() {
    const question = state.questions[state.currentQuestion];
    
    document.getElementById('currentQuestionNum').textContent = state.currentQuestion + 1;
    document.getElementById('totalQuestionsNum').textContent = state.questions.length;
    document.getElementById('currentScore').textContent = state.totalScore;
    document.getElementById('quizQuestionText').textContent = question.question;
    
    const progress = ((state.currentQuestion + 1) / state.questions.length) * 100;
    document.getElementById('progressFill').style.width = `${progress}%`;
    
    const optionsContainer = document.getElementById('quizOptionsContainer');
    
    // HIDE POINTS FROM USERS - Only show for admin
    if (state.isAdmin) {
        optionsContainer.innerHTML = question.options.map((option, index) => `
            <button class="quiz-option" onclick="selectAnswer(${index})">
                <span>${option.text}</span>
                <span class="option-points-display">+${option.points} pts</span>
            </button>
        `).join('');
    } else {
        // For users: No points displayed
        optionsContainer.innerHTML = question.options.map((option, index) => `
            <button class="quiz-option" onclick="selectAnswer(${index})">
                <span>${option.text}</span>
            </button>
        `).join('');
    }
    
    document.getElementById('nextQuestionBtn').disabled = true;
}

function selectAnswer(index) {
    state.selectedAnswer = index;
    
    document.querySelectorAll('.quiz-option').forEach((btn, i) => {
        btn.classList.toggle('selected', i === index);
    });
    
    document.getElementById('nextQuestionBtn').disabled = false;
}

function nextQuestion() {
    if (state.selectedAnswer === null) return;
    
    // Add points from selected answer
    const selectedOption = state.questions[state.currentQuestion].options[state.selectedAnswer];
    state.totalScore += selectedOption.points;
    
    state.selectedAnswer = null;
    
    if (state.currentQuestion + 1 < state.questions.length) {
        state.currentQuestion++;
        console.log(state.currentQuestion)
        renderQuizQuestion();
    } else {
        console.log(state.currentQuestion)
        showResult();
    }
}

async function showResult() {
    // Calculate max possible score
    const maxScore = state.questions.reduce((sum, q) => {
        const maxPoints = Math.max(...q.options.map(opt => opt.points));
        return sum + maxPoints;
    }, 0);
    
    const percentage = Math.round((state.totalScore / maxScore) * 100);
    console.log(!state.isAdmin)
    // Save result if not admin
    if (!state.isAdmin && state.userDetails) {
        const result = {
            ...state.userDetails,
            score: state.totalScore,
            maxScore: maxScore,
            totalQuestions: state.questions.length,
            percentage: percentage,
            completedAt: new Date().toISOString()
        };
        console.log(result)
        try {
            const response = await fetch(state.api, {
              method: "POST",
              headers: {
                "Content-Type": "application/json"
              },
                body: result
            });
        
            const result = await response.json();
            console.log("API Response:", result);
        
          } catch (error) {
            console.error("Fetch Error:", error);
          }
        
        const savedResults = JSON.parse(localStorage.getItem('quizResults') || '[]');
        savedResults.push(result);
        localStorage.setItem('quizResults', JSON.stringify(savedResults));
        
        document.getElementById('thankYouMessage').innerHTML = `
            <p>Thank you, ${state.userDetails.name}!</p>
            <p>Your results have been saved.</p>
        `;
        document.getElementById('thankYouMessage').style.display = 'block';
    } else {
        document.getElementById('thankYouMessage').style.display = 'none';
    }
    
    document.getElementById('finalScore').textContent = `${state.totalScore} / ${maxScore}`;
    document.getElementById('resultPercentage').textContent = `Your CUE Score: ${percentage}%`;
    
    let emoji = '💪';
    if (percentage >= 80) emoji = '🎉';
    else if (percentage >= 60) emoji = '👍';
    
    document.getElementById('resultEmoji').textContent = emoji;
    
    showScreen('resultScreen');
}

function showResult() {

    const maxScore = state.questions.reduce((sum, q) => {
        return sum + Math.max(...q.options.map(o => o.points));
    }, 0);

    const percentage = Math.round((state.totalScore / maxScore) * 100);

    // Update UI
    const emoji =
        percentage >= 80 ? "🎉" :
        percentage >= 60 ? "👍" :
        percentage >= 40 ? "🙂" :
        "😟";

    const tag =
        percentage >= 80 ? "Excellent 🚀" :
        percentage >= 60 ? "Good Job 💡" :
        percentage >= 40 ? "Needs Improvement 📘" :
        "Let's Improve 🔧";

    document.getElementById("resultEmoji").textContent = emoji;
    document.getElementById("finalScore").textContent = `${state.totalScore} / ${maxScore}`;
    document.getElementById("resultPercentage").textContent = `${percentage}%`;
    document.getElementById("scoreTag").textContent = tag;

    showScreen("resultScreen");
}

    
    const container=document.getElementById("resultScreen")
    container.innerHTML = `
        <table class="results-table">
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>LinkedIn</th>
                    <th>Score</th>
                    <th>CUE Score %</th>
                    <th>Date</th>
                </tr>
            </thead>
            <tbody>
                ${results.map(result => `
                    <tr>
                        <td>${result.name}</td>
                        <td>${result.email}</td>
                        <td>${result.phone}</td>
                        <td>
                            ${result.linkedin 
                                ? `<a href="${result.linkedin}" target="_blank">View</a>` 
                                : '<span style="color: #9ca3af;">N/A</span>'}
                        </td>
                        <td><strong>${result.score}/${result.maxScore}</strong></td>
                        <td>
                            <span class="percentage-badge ${
                                result.percentage >= 80 ? 'percentage-high' :
                                result.percentage >= 60 ? 'percentage-medium' :
                                'percentage-low'
                            }">
                                ${result.percentage}%
                            </span>
                        </td>
                        <td>${new Date(result.completedAt).toLocaleDateString()}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;


// Observer for view results screen
document.addEventListener('DOMContentLoaded', () => {
    const observer = new MutationObserver(() => {
        if (document.getElementById('viewResultsScreen').classList.contains('active')) {
            renderResults();
        }
    });
    
    observer.observe(document.getElementById('viewResultsScreen'), {
        attributes: true,
        attributeFilter: ['class']
    });
});

