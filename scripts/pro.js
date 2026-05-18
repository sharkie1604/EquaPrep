document.addEventListener("DOMContentLoaded", () => {
    const userString = localStorage.getItem("user");
    if (!userString) return;

    let user;
    try {
        user = JSON.parse(userString);
    } catch (error) {
        return;
    }

    const exitBtn = document.querySelector(".exit-btn");
    const form = document.getElementById("profileForm");
    const saveBtn = document.querySelector(".save-btn");
    const updateBtn = document.querySelector(".update-btn");
    const nameInput = document.getElementById("profile-name");
    const emailInput = document.getElementById("profile-email");
    const examSelect = document.getElementById("examSelect");
    const classSelect = document.getElementById("profile-class");
    const collegeInput = document.getElementById("profile-college");
    const heading = document.querySelector(".board-content h1");
    const paragraph = document.querySelector(".board-content p");
    const blobs = document.querySelectorAll(".blob");

    const motivationData = {
        JEE: [
            {
                title: "Hi Future Engineer",
                text: "Every mock test takes you one step closer to IIT."
            },
            {
                title: "Future IITian Loading",
                text: "Strong concepts and consistency create ranks."
            }
        ],
        NEET: [
            {
                title: "Hi Future Doctor",
                text: "Your dedication today will save lives tomorrow."
            },
            {
                title: "Medical Dream In Progress",
                text: "Every chapter learned builds your future."
            }
        ]
    };

    let currentMessage = 0;

    function getUsersDB() {
        const dbString = localStorage.getItem("users_db");
        return dbString ? JSON.parse(dbString) : [];
    }

    function populateForm() {
        nameInput.value = user.name || "";
        emailInput.value = user.email || "";
        examSelect.value = motivationData[user.exam] ? user.exam : "JEE";
        classSelect.value = user.grade || "11th";
        collegeInput.value = user.college || "";
        updateMotivation();
    }

    function updateMotivation() {
        const messages = motivationData[examSelect.value] || motivationData.JEE;
        const message = messages[currentMessage % messages.length];
        heading.innerHTML = message.title;
        paragraph.innerHTML = message.text;
    }

    function showButtonStatus(button, statusText, defaultText) {
        button.innerHTML = statusText;
        setTimeout(() => {
            button.innerHTML = defaultText;
        }, 2000);
    }

    function saveProfile() {
        const nextUser = {
            ...user,
            name: nameInput.value.trim(),
            email: emailInput.value.trim(),
            grade: classSelect.value,
            exam: examSelect.value,
            college: collegeInput.value.trim()
        };

        const usersDB = getUsersDB();
        const duplicateUser = usersDB.find((entry) => {
            return entry.email === nextUser.email && entry.email !== user.email;
        });

        if (duplicateUser) {
            alert("An account with this email already exists.");
            return false;
        }

        const existingIndex = usersDB.findIndex((entry) => entry.email === user.email);
        if (existingIndex >= 0) {
            usersDB[existingIndex] = {
                ...usersDB[existingIndex],
                ...nextUser,
                password: usersDB[existingIndex].password || user.password || ""
            };
        } else {
            usersDB.push(nextUser);
        }

        localStorage.setItem("users_db", JSON.stringify(usersDB));
        localStorage.setItem("user", JSON.stringify(nextUser));
        user = nextUser;
        updateMotivation();
        return true;
    }

    if (exitBtn) {
        exitBtn.addEventListener("click", () => {
            window.location.href = "dashboard.html";
        });
    }

    if (form) {
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            if (saveProfile()) {
                showButtonStatus(saveBtn, "Saved ✓", "Save Changes");
            }
        });
    }

    if (updateBtn) {
        updateBtn.addEventListener("click", () => {
            if (saveProfile()) {
                showButtonStatus(updateBtn, "Updated ✓", "Update Profile");
            }
        });
    }

    examSelect.addEventListener("change", () => {
        currentMessage = 0;
        updateMotivation();
    });

    setInterval(() => {
        const messages = motivationData[examSelect.value] || motivationData.JEE;
        currentMessage = (currentMessage + 1) % messages.length;
        updateMotivation();
    }, 5000);

    document.addEventListener("mousemove", (event) => {
        const x = event.clientX / window.innerWidth;
        const y = event.clientY / window.innerHeight;

        blobs.forEach((blob, index) => {
            const speed = (index + 1) * 1.5;
            const moveX = (x - 0.5) * speed;
            const moveY = (y - 0.5) * speed;
            blob.style.transform = `translate(${moveX}px, ${moveY}px)`;
        });
    });

    populateForm();
});