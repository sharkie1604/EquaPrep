// ==========================================
// 1. BROWSER HISTORY LOCK
// ==========================================
// Hijacks the browser's native back button or swipe gesture. 
// Routes the user to the dashboard instead of the submitted exam.
window.history.pushState(null, null, window.location.href);
window.addEventListener('popstate', function(event) {
    window.location.replace('dashboard.html');
});

// ==========================================
// 2. VERTICAL ACCORDION SPA LOGIC
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    const panes = document.querySelectorAll('.vertical-pane');
    
    panes.forEach(pane => {
        pane.addEventListener('click', () => {
            if (pane.classList.contains('active')) return;
            panes.forEach(p => p.classList.remove('active'));
            pane.classList.add('active');
        });
    });

    const btnDashboard = document.getElementById('btn-dashboard');
    if (btnDashboard) {
        btnDashboard.addEventListener('click', () => window.location.href = 'dashboard.html');
    }
});

// ==========================================
// 3. CORE ENGINE LOGIC
// ==========================================
function getGeminiKey() {
    let key = localStorage.getItem('user_gemini_key');
    if (!key) {
        key = prompt("✨ ai mentor requires a google gemini api key.\n\nplease paste your key below.");
        if (key && key.trim() !== "") {
            localStorage.setItem('user_gemini_key', key.trim());
        } else {
            return null;
        }
    }
    return key;
}

function simulateThinking(ms) {
    return new Promise((resolve) => setTimeout(() => resolve("thinking complete!"), ms));
}

document.addEventListener('DOMContentLoaded', async () => {
    const resultString = localStorage.getItem('latest_result');

    if (!resultString) return; // Handled by accordion logic block above

    const results = JSON.parse(resultString);
    const attempted = results.correct + results.incorrect;
    const accuracy = attempted > 0 ? Math.round((results.correct / attempted) * 100) : 0;

    document.getElementById('stat-score').innerText = results.score;
    document.getElementById('stat-attempted').innerText = attempted;
    document.getElementById('stat-correct').innerText = results.correct;
    document.getElementById('stat-incorrect').innerText = results.incorrect;
    document.getElementById('stat-accuracy').innerText = `${accuracy}%`;

    let examData;
    try {
        const response = await fetch(`data/${results.examFile}.json`);
        if (!response.ok) throw new Error("could not load exam database.");
        examData = await response.json();

        const palette = document.getElementById('review-palette');
        
        for (let i = 0; i < examData.length; i++) {
            const btn = document.createElement('button');
            btn.innerText = i + 1;
            
            const state = results.questionStates[i];
            const studentAns = results.userAnswers[i];
            const correctAns = examData[i].correctIndex;

            if (state === 'answered' || state === 'ans-marked') {
                if (studentAns === correctAns) {
                    btn.className = 'review-btn correct';
                } else {
                    btn.className = 'review-btn incorrect';
                }
            } else {
                btn.className = 'review-btn unattempted';
            }

            btn.addEventListener('click', () => renderReviewQuestion(i, examData[i], studentAns, correctAns));
            palette.appendChild(btn);
        }
    } catch (error) {
        document.getElementById('review-viewer').innerHTML = `<div class="viewer-placeholder" style="color:var(--theme-dark);">error loading data</div>`;
        return;
    }

    generateExecutiveSummary(results, examData);
});

async function callGemini(promptText) {
    const apiKey = getGeminiKey();
    if (!apiKey) return "⚠️ system alert: api key required.";

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: promptText }] }] })
        });

        if (!response.ok) {
            if (response.status === 400 || response.status === 401 || response.status === 403) {
                localStorage.removeItem('user_gemini_key');
                return `⚠️ api error ${response.status}: invalid key.`;
            }
            if (response.status === 429) return `⚠️ rate limit (429): please wait 60s.`;
            return `⚠️ server error ${response.status}`;
        }
        
        const data = await response.json();
        return data.candidates[0].content.parts[0].text;
    } catch (error) {
        return "⚠️ network blocked: check adblockers.";
    }
}

async function generateExecutiveSummary(results, examData) {
    const aiCard = document.getElementById('ai-feedback-content');
    const status = document.querySelector('.ai-status');

    const prompt = `
        You are an elite tutor. A student got ${results.score} points (${results.correct} correct, ${results.incorrect} wrong). 
        Provide exactly 3 short, actionable bullet points of advice. 
        Format strictly in HTML using <ul>, <li>, and <strong>. Do not use markdown format.
    `;

    const rawResponse = await callGemini(prompt);
    const aiResponseHTML = rawResponse.replace(/```html\n|```html|```/g, ''); 
    
    status.style.display = 'none';
    aiCard.style.display = 'block';
    aiCard.innerHTML = `<h3>strategic assessment</h3> ${aiResponseHTML}`;
}

function renderReviewQuestion(index, qData, studentAns, correctAns) {
    const viewer = document.getElementById('review-viewer');
    let optionsHTML = "";
    const qOpts = qData.options['en'] || qData.options; 
    
    qOpts.forEach((opt, idx) => {
        let cssClass = "review-option";
        let label = "";

        if (idx === correctAns) {
            cssClass += " correct-ans";
            label = "correct";
        } else if (idx === studentAns) {
            cssClass += " student-wrong-ans";
            label = "yours";
        }

        optionsHTML += `
            <div class="${cssClass}">
                <span><strong>opt ${idx + 1}:</strong> ${opt}</span>
                <span style="font-size:10px; font-weight:bold;">${label}</span>
            </div>
        `;
    });

    const qText = qData.question['en'] || qData.question;

    viewer.innerHTML = `
        <div class="review-q-text">q${index + 1}: ${qText}</div>
        <div class="review-options-container">${optionsHTML}</div>
        <button id="btn-ai-solve" class="btn-brutal">generate proof</button>
        <div id="ai-solution-container" style="margin-top: 20px; padding-top: 20px; border-top: 1px solid rgba(0,0,0,0.1); display: none;"></div>
    `;

    if (window.renderMathInElement) {
        renderMathInElement(viewer, { delimiters: [{left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false}, {left: '\\(', right: '\\)', display: false}, {left: '\\[', right: '\\]', display: true}], throwOnError: false });
    }

    const btnSolve = document.getElementById('btn-ai-solve');
    const solutionContainer = document.getElementById('ai-solution-container');

    btnSolve.addEventListener('click', async () => {
        btnSolve.innerText = "processing...";
        btnSolve.disabled = true;
        solutionContainer.style.display = 'block';
        solutionContainer.innerHTML = `<span class="pulse-dot" style="display:inline-block;"></span> computing logic...`;

        try { await simulateThinking(1000); } catch (err) {}

        const prompt = `
            Explain step-by-step why Option ${correctAns + 1} is correct for: ${qText}.
            Format in HTML using <p>, <ul>, <strong>. Do not use markdown format.
            CRITICAL: Use single $ for inline math (e.g. let $x = 5$). Use $$ ONLY for display equations.
        `;

        const rawResponse = await callGemini(prompt);
        const aiResponseHTML = rawResponse.replace(/```html\n|```html|```/g, '');
        
        btnSolve.style.display = 'none'; 
        solutionContainer.innerHTML = `<strong>logic engine:</strong><br><br>${aiResponseHTML}`;

        if (window.renderMathInElement) {
            renderMathInElement(solutionContainer, { delimiters: [{left: '$$', right: '$$', display: true}, {left: '$', right: '$', display: false}, {left: '\\(', right: '\\)', display: false}, {left: '\\[', right: '\\]', display: true}], throwOnError: false });
        }
    });
}