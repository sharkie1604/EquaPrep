//js for search page and debouncing logic
document.addEventListener('DOMContentLoaded', () => {
    
    const userString = localStorage.getItem('user');
    if (!userString) return; 
    const user = JSON.parse(userString);

    const greetingElement = document.getElementById('user-greeting');
    if (greetingElement) greetingElement.innerHTML = `Welcome, <strong>${user.name.split(' ')[0]}</strong>`;

    const targetElement = document.getElementById('user-target');
    if (targetElement) targetElement.innerText = `Class ${user.grade} | Target: ${user.exam}`;

    const btnLogout = document.getElementById('btn-logout');
    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            localStorage.removeItem('user');
            window.location.href = 'index.html';
        });
    }

    const subjectGrid = document.getElementById('subject-grid');
    let allSubjects = []; 

    if (user.exam === "JEE") {
        allSubjects = [
            { title: "Mathematics", icon: "📐", desc: "Calculus, Algebra, Coordinate Geometry", file: "math" },
            { title: "Physics", icon: "⚛️", desc: "Mechanics, Thermodynamics, Electromagnetism", file: "physics" },
            { title: "Chemistry", icon: "🧪", desc: "Physical, Organic, Inorganic", file: "chemistry" },
            { title: "Kinematics", icon: "🚀", desc: "1D and 2D Motion, Projectiles", file: "physics_kinematics" }
        ];
    } else if (user.exam === "NEET") {
        allSubjects = [
            { title: "Biology", icon: "🧬", desc: "Botany and Zoology", file: "biology" },
            { title: "Physics", icon: "⚛️", desc: "Mechanics, Thermodynamics, Optics", file: "physics" },
            { title: "Chemistry", icon: "🧪", desc: "Physical, Organic, Inorganic", file: "chemistry" },
            { title: "Human Physiology", icon: "🫀", desc: "Digestion, Circulation, Nervous System", file: "biology_physiology" }
        ];
    }

    function renderGrid(subjectsToRender) {
        if (!subjectGrid) return;
        
        if (subjectsToRender.length === 0) {
            subjectGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #64748b; padding: 40px;">No tests found matching your search.</p>`;
            return;
        }

        let cardsHTML = "";
        subjectsToRender.forEach(subject => {
            cardsHTML += `
                <div class="subject-card" onclick="startExam('${subject.file}')">
                    <div class="card-title">${subject.icon} ${subject.title}</div>
                    <div class="card-meta">${subject.desc}</div>
                    <button class="start-btn">Take Mock Test</button>
                </div>
            `;
        });
        subjectGrid.innerHTML = cardsHTML;
    }

    renderGrid(allSubjects);

    function debounce(func, delay) {
        let timeoutId;
        return function (...args) {
            clearTimeout(timeoutId); 
            timeoutId = setTimeout(() => {
                func.apply(this, args); 
            }, delay);
        };
    }

    function executeSearch(query) {
        const lowerCaseQuery = query.toLowerCase().trim();
        
        const filteredSubjects = allSubjects.filter(sub => {
            return sub.title.toLowerCase().includes(lowerCaseQuery) || 
                   sub.desc.toLowerCase().includes(lowerCaseQuery);
        });

        renderGrid(filteredSubjects);
    }

    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('btn-search');

    if (searchInput && searchBtn) {
        searchInput.addEventListener('input', debounce((e) => {
            executeSearch(e.target.value);
        }, 300));

        searchBtn.addEventListener('click', () => {
            executeSearch(searchInput.value);
        });

        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                executeSearch(searchInput.value);
            }
        });
    }
});

window.startExam = function(subjectFile) {
    localStorage.setItem('current_exam', subjectFile);
    window.location.href = 'exam.html'; 
};