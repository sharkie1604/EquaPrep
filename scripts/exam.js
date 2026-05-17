document.addEventListener('DOMContentLoaded', () => {

    const userString = localStorage.getItem('user');
    const currentExamFile = localStorage.getItem('current_exam');

    if (!userString || !currentExamFile) {
        window.location.href = 'index.html';
        return;
    }

    const user = JSON.parse(userString);

    const instructionsView = document.getElementById('instructions-view');
    const mainExamView = document.getElementById('main-exam-view');
    const checkbox = document.getElementById('agree-checkbox');
    const proceedBtn = document.getElementById('btn-proceed');

    if (checkbox && proceedBtn) {
        checkbox.addEventListener('change', (e) => {
            proceedBtn.disabled = !e.target.checked;
        });

        proceedBtn.addEventListener('click', () => {
            const elem = document.documentElement;
            if (elem.requestFullscreen) {
                elem.requestFullscreen().catch(() => {});
            }

            instructionsView.style.display = 'none';
            mainExamView.style.display = 'flex';

            const candidateNameEl = document.getElementById('cand-name');
            if (candidateNameEl) {
                candidateNameEl.innerText = user.name;
            }

            const formattedSubject = currentExamFile.charAt(0).toUpperCase() + currentExamFile.slice(1);
            document.getElementById('cand-subject').innerText = formattedSubject;
            document.getElementById('section-name').innerText = formattedSubject;

            initializeEngine();
        });
    }

    const divider = document.querySelector('.panel-divider');
    const rightPanel = document.querySelector('.right-panel');
    const arrow = document.querySelector('.collapse-arrow');

    if (divider && rightPanel && arrow) {
        divider.addEventListener('click', () => {
            if (rightPanel.style.display === 'none') {
                rightPanel.style.display = 'flex';
                arrow.innerText = '>';
            } else {
                rightPanel.style.display = 'none';
                arrow.innerText = '<';
            }
        });
    }

    let examData = [];
    let currentQuestionIndex = 0;
    let questionStates = [];
    let userAnswers = {};
    let remainingSeconds = 10800;
    let timerInterval;

    function saveSession() {
        const sessionData = {
            currentQuestionIndex,
            questionStates,
            userAnswers,
            remainingSeconds
        };
        localStorage.setItem('exam_session', JSON.stringify(sessionData));
    }

    async function initializeEngine() {
        try {
            const response = await fetch(`data/${currentExamFile}.json`);
            if (!response.ok) throw new Error();

            examData = await response.json();

            const savedSession = localStorage.getItem('exam_session');

            if (savedSession) {
                const session = JSON.parse(savedSession);
                currentQuestionIndex = session.currentQuestionIndex;
                questionStates = session.questionStates;
                userAnswers = session.userAnswers;
                remainingSeconds = session.remainingSeconds;
            } else {
                questionStates = new Array(examData.length).fill('not-visited');
                questionStates[0] = 'not-answered';
            }

            generatePalette();
            renderQuestion(currentQuestionIndex);
            startTimer();

        } catch (error) {
            document.getElementById('q-text').innerHTML = `<span style="color: #d9534f;">System Error: Failed to load database.</span>`;
        }
    }

    function startTimer() {
        const display = document.getElementById('timer');
        
        timerInterval = setInterval(() => {
            let hours = parseInt(remainingSeconds / 3600, 10);
            let minutes = parseInt((remainingSeconds % 3600) / 60, 10);
            let seconds = parseInt(remainingSeconds % 60, 10);

            hours = hours < 10 ? "0" + hours : hours;
            minutes = minutes < 10 ? "0" + minutes : minutes;
            seconds = seconds < 10 ? "0" + seconds : seconds;

            display.textContent = hours + ":" + minutes + ":" + seconds;

            if (remainingSeconds % 5 === 0) {
                saveSession();
            }

            if (--remainingSeconds < 0) {
                clearInterval(timerInterval);
                submitExam(true);
            }
        }, 1000);
    }

    function generatePalette() {
        const grid = document.getElementById('palette-grid');
        grid.innerHTML = '';
        
        for (let i = 0; i < examData.length; i++) {
            const btn = document.createElement('button');
            btn.className = `grid-btn ${questionStates[i]}`;
            btn.innerText = i + 1;
            btn.onclick = () => jumpToQuestion(i);
            grid.appendChild(btn);
        }
        updateLegend();
    }

    function renderQuestion(index) {
        currentQuestionIndex = index;
        const qData = examData[index];
        
        document.getElementById('q-number').innerText = `Question ${index + 1}:`;
        document.getElementById('q-text').innerHTML = qData.question;
        
        let optionsHTML = "";
        qData.options.forEach((opt, idx) => {
            const isChecked = userAnswers[index] === idx ? 'checked' : '';
            optionsHTML += `
                <label style="display:flex; gap:10px; cursor:pointer; padding: 10px; background: #f8f8f8; border: 1px solid #ddd; border-radius: 4px;">
                    <input type="radio" name="q-option" value="${idx}" ${isChecked}>
                    <span>${opt}</span>
                </label>
            `;
        });
        document.getElementById('options-container').innerHTML = optionsHTML;
        
        renderMathInElement(document.querySelector('.left-panel'), {
            delimiters: [
                {left: '$$', right: '$$', display: true},
                {left: '$', right: '$', display: false},
                {left: '\\(', right: '\\)', display: false},
                {left: '\\[', right: '\\]', display: true}
            ],
            throwOnError: false
        });
        
        updatePaletteUI();
    }

    function jumpToQuestion(index) {
        if (questionStates[currentQuestionIndex] === 'not-visited') {
            questionStates[currentQuestionIndex] = 'not-answered';
        }
        
        renderQuestion(index);
        
        if (questionStates[index] === 'not-visited') {
            questionStates[index] = 'not-answered';
        }
        
        saveSession();
        updatePaletteUI();
    }

    function updatePaletteUI() {
        const buttons = document.querySelectorAll('.grid-btn');
        buttons.forEach((btn, idx) => {
            btn.className = `grid-btn ${questionStates[idx]}`;
        });
        updateLegend();
    }

    function updateLegend() {
        const counts = {
            'not-visited': 0, 'not-answered': 0, 'answered': 0, 'marked': 0, 'ans-marked': 0
        };
        questionStates.forEach(state => counts[state]++);
        
        const rightPanel = document.querySelector('.right-panel');
        
        rightPanel.querySelector('.badge-not-visited').innerText = counts['not-visited'];
        rightPanel.querySelector('.badge-not-answered').innerText = counts['not-answered'];
        rightPanel.querySelector('.badge-answered').innerText = counts['answered'];
        rightPanel.querySelector('.badge-marked').innerText = counts['marked'];
        
        const ansMarkedBadge = rightPanel.querySelector('.badge-ans-marked');
        if(ansMarkedBadge) {
            ansMarkedBadge.innerHTML = `${counts['ans-marked']}<span class="dot"></span>`;
        }
    }

    const btnSaveNext = document.getElementById('btn-save-next');
    const btnClear = document.getElementById('btn-clear');
    const btnSaveMark = document.getElementById('btn-save-mark');
    const btnMarkNext = document.getElementById('btn-mark-next');
    const btnBack = document.getElementById('btn-back');
    const btnNext = document.getElementById('btn-next');
    const btnSubmit = document.getElementById('btn-submit');

    function getSelectedOption() {
        const selected = document.querySelector('input[name="q-option"]:checked');
        return selected ? parseInt(selected.value, 10) : null;
    }

    function moveToNextQuestion() {
        if (currentQuestionIndex < examData.length - 1) {
            jumpToQuestion(currentQuestionIndex + 1);
        } else {
            updatePaletteUI();
        }
    }

    if (btnSaveNext) {
        btnSaveNext.addEventListener('click', () => {
            const ans = getSelectedOption();
            if (ans !== null) {
                userAnswers[currentQuestionIndex] = ans;
                questionStates[currentQuestionIndex] = 'answered';
            } else {
                questionStates[currentQuestionIndex] = 'not-answered';
            }
            saveSession();
            moveToNextQuestion();
        });
    }

    if (btnClear) {
        btnClear.addEventListener('click', () => {
            const radios = document.querySelectorAll('input[name="q-option"]');
            radios.forEach(r => r.checked = false);
            delete userAnswers[currentQuestionIndex];
            questionStates[currentQuestionIndex] = 'not-answered';
            saveSession();
            updatePaletteUI();
        });
    }

    if (btnSaveMark) {
        btnSaveMark.addEventListener('click', () => {
            const ans = getSelectedOption();
            if (ans !== null) {
                userAnswers[currentQuestionIndex] = ans;
                questionStates[currentQuestionIndex] = 'ans-marked';
            } else {
                questionStates[currentQuestionIndex] = 'marked';
            }
            saveSession();
            moveToNextQuestion();
        });
    }

    if (btnMarkNext) {
        btnMarkNext.addEventListener('click', () => {
            questionStates[currentQuestionIndex] = 'marked';
            saveSession();
            moveToNextQuestion();
        });
    }

    if (btnBack) {
        btnBack.addEventListener('click', () => {
            if (currentQuestionIndex > 0) {
                jumpToQuestion(currentQuestionIndex - 1);
            }
        });
    }

    if (btnNext) {
        btnNext.addEventListener('click', () => {
            moveToNextQuestion();
        });
    }

    function calculateScore() {
        let score = 0;
        let correct = 0;
        let incorrect = 0;
        let unattempted = 0;

        examData.forEach((question, index) => {
            const state = questionStates[index];
            const userAnswer = userAnswers[index];

            if (state === 'answered' || state === 'ans-marked') {
                if (userAnswer === question.correctIndex) {
                    score += 4;
                    correct++;
                } else {
                    score -= 1;
                    incorrect++;
                }
            } else {
                unattempted++;
            }
        });

        return { score, correct, incorrect, unattempted };
    }

    function submitExam(isAutoSubmit = false) {
        if (!isAutoSubmit) {
            if (!confirm("Are you sure you want to submit the exam? No changes can be made after submission.")) {
                return;
            }
        } else {
            alert("Time is up! Your exam is being automatically submitted.");
        }

        const finalResults = calculateScore();
        
        // --- NEW: Package the review data before wiping ---
        finalResults.userAnswers = userAnswers;
        finalResults.questionStates = questionStates;
        finalResults.examFile = currentExamFile; 
        // ------------------------------------------------

        localStorage.setItem('latest_result', JSON.stringify(finalResults));
        
        // Security wipe
        localStorage.removeItem('current_exam');
        localStorage.removeItem('exam_session'); 
        
        if (document.fullscreenElement) {
            document.exitFullscreen().catch(() => {});
        }

        // Make sure this points to analytics now!
        window.location.href = 'analytics.html'; 
    }

    if (btnSubmit) {
        btnSubmit.addEventListener('click', () => {
            submitExam(false);
        });
    }
     
    document.addEventListener('keydown', (e) => {
        if (document.getElementById('main-exam-view').style.display !== 'flex') return;

        if (['1', '2', '3', '4'].includes(e.key)) {
            const index = parseInt(e.key, 10) - 1;
            const radios = document.querySelectorAll('input[name="q-option"]');
            if (radios[index]) {
                radios[index].checked = true;
            }
        }

        switch (e.key) {
            case 'Enter':
                if (btnSaveNext) btnSaveNext.click();
                break;
            case 'Backspace':
            case 'Delete':
                if (btnClear) btnClear.click();
                break;
            case 'ArrowRight':
                if (btnNext) btnNext.click();
                break;
            case 'ArrowLeft':
                if (btnBack) btnBack.click();
                break;
            case 'm':
            case 'M':
                if (btnMarkNext) btnMarkNext.click();
                break;
            case 's':
            case 'S':
                if (btnSaveMark) btnSaveMark.click();
                break;
        }
    });
});