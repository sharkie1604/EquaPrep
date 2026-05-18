document.addEventListener('DOMContentLoaded', () => {
    
    // Auto-redirect if already logged in
    if(localStorage.getItem('user')) {
        window.location.href = 'dashboard.html';
        return;
    }

    const tabLogin = document.getElementById('tab-login');
    const tabSignup = document.getElementById('tab-signup');
    const formLogin = document.getElementById('login-form');
    const formSignup = document.getElementById('signup-form');

    tabSignup.addEventListener('click', () => {
        tabSignup.classList.add('active');
        tabLogin.classList.remove('active');
        formSignup.classList.remove('hidden');
        formLogin.classList.add('hidden');
    });

    tabLogin.addEventListener('click', () => {
        tabLogin.classList.add('active');
        tabSignup.classList.remove('active');
        formLogin.classList.remove('hidden');
        formSignup.classList.add('hidden');
    });

    function getUsersDB() {
        const dbString = localStorage.getItem('users_db');
        return dbString ? JSON.parse(dbString) : [];
    }

    if (formSignup) {
        formSignup.addEventListener('submit', (event) => {
            event.preventDefault();
            
            const name = document.getElementById('signup-name').value.trim();
            const email = document.getElementById('signup-email').value.trim();
            const password = document.getElementById('signup-password').value;
            const studentClass = document.getElementById('student-class').value;
            const targetExam = document.getElementById('target-exam').value;

            const usersDB = getUsersDB();

            const userExists = usersDB.find(u => u.email === email);
            if (userExists) {
                alert("An account with this email already exists. Please log in.");
                return;
            }

            // Initialize user with empty college field for profile page to use later
            const newUser = { name, email, password, grade: studentClass, exam: targetExam, college: "" };
            
            usersDB.push(newUser);
            localStorage.setItem('users_db', JSON.stringify(usersDB));
            localStorage.setItem('user', JSON.stringify(newUser));
            
            // Redirect to the Dashboard
            window.location.href = 'dashboard.html';
        });
    }

    if (formLogin) {
        formLogin.addEventListener('submit', (event) => {
            event.preventDefault();

            const email = document.getElementById('login-email').value.trim();
            const password = document.getElementById('login-password').value;

            const usersDB = getUsersDB();
            const foundUser = usersDB.find(u => u.email === email);

            if (!foundUser) {
                alert("No account found with this email. Please sign up.");
                return;
            }

            if (foundUser.password !== password) {
                alert("Incorrect password. Try again.");
                return;
            }

            localStorage.setItem('user', JSON.stringify(foundUser));
            
            // Redirect to the Dashboard
            window.location.href = 'dashboard.html';
        });
    }
});