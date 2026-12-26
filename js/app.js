
// ==========================================
// PETAPAHAM - APPLICATION ENGINE
// ==========================================


// 1. DATA MANAGEMENT
// ==========================================

function getAttempts() {
    return JSON.parse(
        localStorage.getItem(APP_CONFIG.storageKey) || "[]"
    );
}

function saveAttempt(attempt) {
    const attempts = getAttempts();

    attempts.push(attempt);

    localStorage.setItem(
        APP_CONFIG.storageKey,
        JSON.stringify(attempts)
    );
}

function getLatestAttempt(name) {
    const attempts = getAttempts();

    return attempts
        .filter(item => item.name === name)
        .sort((a, b) => b.timestamp - a.timestamp)[0];
}


// 2. APPLICATION STATE
// ==========================================

let currentRole = "student";
let currentPage = "home";


// 3. DOM ELEMENTS
// ==========================================

const roleSelect = document.getElementById("roleSelect");

const navLinks = document.querySelectorAll(".nav-link");

const pages = document.querySelectorAll(".page");

const pageTitle = document.getElementById("pageTitle");

const userInfo = document.getElementById("userInfo");

const quizContainer = document.getElementById("quizContainer");

const resultModal = document.getElementById("resultModal");


// 4. HELPER FUNCTIONS
// ==========================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function formatDate(timestamp) {
    return new Date(timestamp).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}

function getCurrentStudent() {
    return JSON.parse(
        localStorage.getItem(APP_CONFIG.currentUserKey) || "{}"
    );
}


// 5. PAGE NAVIGATION
// ==========================================

function navigateTo(page) {
    const allowedPages = currentRole === "student"
        ? ["home", "assessment", "report"]
        : ["home", "teacher"];

    if (!allowedPages.includes(page)) return;

    currentPage = page;

    pages.forEach(item => item.classList.remove("active"));

    const targetPage = document.getElementById(
        page + "Page"
    );

    if (targetPage) {
        targetPage.classList.add("active");
    }

    navLinks.forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.page === page
        );
    });

    const titles = {
        home: "Overview",
        assessment: "Diagnostic Assessment",
        report: "Student Report",
        teacher: "Class Intelligence"
    };

    pageTitle.textContent = titles[page] || "PetaPaham";

    if (page === "home") renderHome();
    if (page === "report") renderReport();
    if (page === "teacher") renderTeacherDashboard();

    window.scrollTo(0, 0);
}

navLinks.forEach(link => {
    link.addEventListener("click", () => {
        navigateTo(link.dataset.page);
    });
});


// 6. ROLE MANAGEMENT
// ==========================================

function changeRole(role) {
    currentRole = role;

    const isStudent = role === "student";

    document.getElementById("assessmentNav").hidden = !isStudent;
    document.getElementById("reportNav").hidden = !isStudent;
    document.getElementById("teacherNav").hidden = isStudent;

    userInfo.textContent = isStudent
        ? "Mode Siswa"
        : "Mode Guru";

    navigateTo("home");
}

roleSelect.addEventListener("change", event => {
    changeRole(event.target.value);
});


// 7. HOME DASHBOARD
// ==========================================

function renderHome() {
    const container = document.getElementById("homeStats");

    const attempts = getAttempts();

    if (currentRole === "student") {
        const student = getCurrentStudent();

        const latest = student.name
            ? getLatestAttempt(student.name)
            : null;

        container.innerHTML = `
            <div class="stat-card">
                <p>Asesmen Terakhir</p>
                <h2>${latest ? formatDate(latest.timestamp) : "-"}</h2>
            </div>

            <div class="stat-card">
                <p>Skor Terakhir</p>
                <h2>${latest ? latest.score + "%" : "-"}</h2>
            </div>

            <div class="stat-card">
                <p>Jumlah Asesmen</p>
                <h2>${student.name
                    ? attempts.filter(a => a.name === student.name).length
                    : 0
                }</h2>
            </div>
        `;
    } else {
        const students = new Set(
            attempts.map(a => a.name + "|" + a.studentClass)
        );

        const avg = attempts.length
            ? Math.round(
                attempts.reduce((sum, a) => sum + a.score, 0)
                / attempts.length
            )
            : 0;

        container.innerHTML = `
            <div class="stat-card">
                <p>Total Peserta</p>
                <h2>${students.size}</h2>
            </div>

            <div class="stat-card">
                <p>Total Asesmen</p>
                <h2>${attempts.length}</h2>
            </div>

            <div class="stat-card">
                <p>Rata-rata Skor</p>
                <h2>${avg}%</h2>
            </div>
        `;
    }
}


// 8. ASSESSMENT RENDERING
// ==========================================

function renderAssessment() {
    quizContainer.innerHTML = QUESTIONS.map((question, index) => `
        <div class="question-card">

            <div class="question-number">
                QUESTION ${index + 1} / ${QUESTIONS.length}
            </div>

            <small>${escapeHTML(question.domain)}</small>

            <h3 style="margin-top:12px;line-height:1.6">
                ${escapeHTML(question.question)}
            </h3>

            <div class="question-context">
                ${question.context}
            </div>

            <div class="options-container">
                ${question.options.map(option => `
                    <label class="option">

                        <input
                            type="radio"
                            name="question-${question.id}"
                            value="${option.id}"
                        >

                        <span>
                            <strong>${option.id}.</strong>
                            ${escapeHTML(option.text)}
                        </span>

                    </label>
                `).join("")}
            </div>

        </div>
    `).join("");

    quizContainer.addEventListener("change", updateProgress);

    updateProgress();
}

function updateProgress() {
    const answered = QUESTIONS.filter(question =>
        document.querySelector(
            `input[name="question-${question.id}"]:checked`
        )
    ).length;

    document.getElementById("quizProgress").textContent =
        `${answered} dari ${QUESTIONS.length} soal dijawab`;
}

function startAssessment() {
    renderAssessment();

    navigateTo("assessment");
}

document.getElementById("startAssessment").addEventListener(
    "click",
    startAssessment
);


// 9. DIAGNOSTIC ENGINE
// ==========================================

function analyzeAnswers(answers) {
    const results = [];

    QUESTIONS.forEach(question => {
        const selectedAnswer = answers[question.id];

        const isCorrect =
            selectedAnswer === question.correctAnswer;

        let misconception = null;

        if (!isCorrect) {
            misconception =
                question.misconceptions[selectedAnswer] || null;
        }

        results.push({
            questionId: question.id,
            domain: question.domain,
            competency: question.competency,
            selectedAnswer,
            correctAnswer: question.correctAnswer,
            isCorrect,
            misconception
        });
    });

    return results;
}


// 10. SUBMIT ASSESSMENT
// ==========================================

function submitAssessment() {
    const nameInput = document.getElementById("studentName");

    const classInput = document.getElementById("studentClass");

    const name = nameInput.value.trim();

    const studentClass = classInput.value.trim();

    if (!name || !studentClass) {
        alert("Masukkan nama dan kelas terlebih dahulu.");
        return;
    }

    const answers = {};

    for (const question of QUESTIONS) {
        const selected = document.querySelector(
            `input[name="question-${question.id}"]:checked`
        );

        if (!selected) {
            alert("Masih ada soal yang belum dijawab.");
            return;
        }

        answers[question.id] = selected.value;
    }

    const results = analyzeAnswers(answers);

    const correctCount = results.filter(
        result => result.isCorrect
    ).length;

    const score = Math.round(
        (correctCount / QUESTIONS.length) * 100
    );

    const attempt = {
        id: Date.now(),
        name,
        studentClass,
        answers,
        results,
        score,
        correctCount,
        totalQuestions: QUESTIONS.length,
        timestamp: Date.now()
    };

    saveAttempt(attempt);

    localStorage.setItem(
        APP_CONFIG.currentUserKey,
        JSON.stringify({
            name,
            studentClass
        })
    );

    document.getElementById("modalMessage").textContent =
        `Kamu menjawab ${correctCount} dari ${QUESTIONS.length} soal dengan benar.`;

    resultModal.classList.add("show");

    renderHome();
}

document.getElementById("submitAssessment").addEventListener(
    "click",
    submitAssessment
);


// 11. STUDENT REPORT
// ==========================================

function renderReport() {
    const container = document.getElementById("reportContainer");

    const student = getCurrentStudent();

    if (!student.name) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>Belum ada hasil asesmen</h3>
                <p>Kerjakan asesmen untuk melihat laporanmu.</p>
            </div>
        `;
        return;
    }

    const attempts = getAttempts()
        .filter(a => a.name === student.name)
        .sort((a, b) => b.timestamp - a.timestamp);

    if (!attempts.length) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>Belum ada hasil asesmen</h3>
                <p>Silakan mulai asesmen terlebih dahulu.</p>
            </div>
        `;
        return;
    }

    const latest = attempts[0];

    const misconceptionResults = latest.results.filter(
        result => result.misconception
    );

    const diagnosisHTML = latest.results.map(result => `
        <div class="result-item">

            <strong>${escapeHTML(result.domain)}</strong>

            <p>
                ${escapeHTML(result.competency)}
            </p>

            <span class="tag">
                ${result.isCorrect
                    ? "Jawaban benar"
                    : "Perlu penguatan"
                }
            </span>

            ${result.misconception ? `
                <div class="recommendation">
                    <strong>
                        ${escapeHTML(result.misconception.name)}
                    </strong>

                    <p>
                        ${escapeHTML(result.misconception.description)}
                    </p>

                    <p>
                        <strong>Rekomendasi:</strong>
                        ${escapeHTML(result.misconception.recommendation)}
                    </p>
                </div>
            ` : ""}
        </div>
    `).join("");

    const previous = attempts[1];

    container.innerHTML = `
        <div class="panel">

            <p>Nama: <strong>${escapeHTML(latest.name)}</strong></p>
            <p>Kelas: <strong>${escapeHTML(latest.studentClass)}</strong></p>
            <p>Tanggal: ${formatDate(latest.timestamp)}</p>

        </div>

        <div class="stats-grid">

            <div class="stat-card">
                <p>Skor</p>
                <h2>${latest.score}%</h2>
            </div>

            <div class="stat-card">
                <p>Jawaban Benar</p>
                <h2>${latest.correctCount}/${latest.totalQuestions}</h2>
            </div>

            <div class="stat-card">
                <p>Indikasi Kesulitan</p>
                <h2>${misconceptionResults.length}</h2>
            </div>

        </div>

        <div class="panel">
            <h3>Analisis Pemahaman</h3>

            ${diagnosisHTML}
        </div>

        <div class="panel">
            <h3>Perkembangan Belajar</h3>

            ${previous ? `
                <p>
                    Skor sebelumnya:
                    <strong>${previous.score}%</strong>
                </p>

                <p>
                    Skor terbaru:
                    <strong>${latest.score}%</strong>
                </p>

                <p style="margin-top:12px">
                    ${latest.score > previous.score
                        ? "Skor asesmen meningkat dibandingkan asesmen sebelumnya."
                        : latest.score < previous.score
                        ? "Skor asesmen menurun dibandingkan asesmen sebelumnya."
                        : "Skor asesmen sama dengan asesmen sebelumnya."
                    }
                </p>
            ` : `
                <p>Belum ada asesmen sebelumnya untuk dibandingkan.</p>
            `}
        </div>
    `;
}


// 12. TEACHER DASHBOARD
// ==========================================

function renderTeacherDashboard() {
    const container = document.getElementById("teacherDashboard");

    const attempts = getAttempts();

    if (!attempts.length) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>Belum ada data asesmen</h3>
                <p>
                    Data analisis kelas akan muncul setelah siswa
                    menyelesaikan asesmen.
                </p>
                <button class="primary-btn" id="seedDemo">
                    Isi Data Demo
                </button>
            </div>
        `;

        document.getElementById("seedDemo").addEventListener(
            "click",
            seedDemoData
        );

        return;
    }

    // Mengambil data asesmen terbaru setiap siswa
    const latestAttempts = new Map();

    attempts.forEach(attempt => {
        const key = attempt.name + "|" + attempt.studentClass;

        const previous = latestAttempts.get(key);

        if (!previous || attempt.timestamp > previous.timestamp) {
            latestAttempts.set(key, attempt);
        }
    });

    const students = Array.from(latestAttempts.values());

    const classes = [...new Set(
        students.map(student => student.studentClass)
    )];

    const selectedClass = classes[0];

    const classAttempts = students.filter(
        student => student.studentClass === selectedClass
    );

    const average = Math.round(
        classAttempts.reduce((sum, item) => sum + item.score, 0)
        / classAttempts.length
    );

    // Analisis pola miskonsepsi
    const misconceptionCounts = {};

    QUESTIONS.forEach(question => {
        misconceptionCounts[question.id] = {
            question,
            count: 0
        };
    });

    classAttempts.forEach(attempt => {
        attempt.results.forEach(result => {
            if (!result.isCorrect) {
                misconceptionCounts[result.questionId].count++;
            }
        });
    });

    const analysis = Object.values(misconceptionCounts);

    const maxCount = Math.max(
        ...analysis.map(item => item.count),
        1
    );

    const analysisHTML = analysis.map(item => {
        const percentage = Math.round(
            item.count / classAttempts.length * 100
        );

        return `
            <div class="bar-row">

                <div class="bar-label">
                    <strong>
                        ${escapeHTML(item.question.competency)}
                    </strong>

                    <span>${percentage}%</span>
                </div>

                <div class="bar-track">
                    <div
                        class="bar-fill"
                        style="width:${percentage}%"
                    ></div>
                </div>

                <small>
                    ${item.count} dari ${classAttempts.length} siswa
                </small>

            </div>
        `;
    }).join("");

    // Rekomendasi berdasarkan data
    const highest = [...analysis].sort(
        (a, b) => b.count - a.count
    )[0];

    const recommendations = highest.count > 0
        ? highest.question.competency
        : null;

    const tableHTML = classAttempts.map(student => `
        <tr>
            <td>${escapeHTML(student.name)}</td>
            <td>${escapeHTML(student.studentClass)}</td>
            <td>${student.score}%</td>
            <td>
                ${student.results.filter(
                    result => !result.isCorrect
                ).length} konsep perlu penguatan
            </td>
        </tr>
    `).join("");

    container.innerHTML = `

        <div class="panel">
            <label for="classFilter">Pilih kelas</label>

            <select id="classFilter">
                ${classes.map(className => `
                    <option value="${escapeHTML(className)}">
                        ${escapeHTML(className)}
                    </option>
                `).join("")}
            </select>
        </div>

        <div class="stats-grid">

            <div class="stat-card">
                <p>Jumlah Siswa</p>
                <h2>${classAttempts.length}</h2>
            </div>

            <div class="stat-card">
                <p>Rata-rata Skor</p>
                <h2>${average}%</h2>
            </div>

            <div class="stat-card">
                <p>Jumlah Asesmen</p>
                <h2>${classAttempts.reduce(
                    (sum, student) => sum + student.results.length, 0
                )}</h2>
            </div>

        </div>

        <div class="panel">
            <h3>Pemetaan Kesulitan Konsep</h3>
            <p>
                Persentase siswa yang menjawab salah pada
                masing-masing kompetensi.
            </p>

            ${analysisHTML}
        </div>

        <div class="panel">
            <h3>Temuan Pembelajaran</h3>

            ${recommendations ? `
                <div class="recommendation">
                    <strong>Kompetensi yang perlu ditinjau:</strong>

                    <p>${escapeHTML(recommendations)}</p>

                    <p>
                        Guru disarankan meninjau kembali pemahaman
                        konsep dan strategi pembelajaran pada
                        kompetensi tersebut.
                    </p>
                </div>
            ` : `
                <p>Belum ditemukan kesalahan pada asesmen ini.</p>
            `}
        </div>

        <div class="panel">
            <h3>Data Siswa</h3>

            <div style="overflow-x:auto">
                <table class="student-table">

                    <thead>
                        <tr>
                            <th>Nama</th>
                            <th>Kelas</th>
                            <th>Skor</th>
                            <th>Analisis</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${tableHTML}
                    </tbody>

                </table>
            </div>
        </div>
    `;

    const filter = document.getElementById("classFilter");

    filter.value = selectedClass;

    filter.addEventListener("change", () => {
        renderTeacherDashboardForClass(filter.value);
    });
}


// 13. CLASS FILTER
// ==========================================

function renderTeacherDashboardForClass(className) {
    const original = getAttempts();

    const filtered = original.filter(
        item => item.studentClass === className
    );

    // Render dashboard berdasarkan kelas yang dipilih.
    // Data asli tidak diubah.
    const latestByStudent = new Map();

    filtered.forEach(attempt => {
        const previous = latestByStudent.get(attempt.name);

        if (!previous || attempt.timestamp > previous.timestamp) {
            latestByStudent.set(attempt.name, attempt);
        }
    });

    const students = Array.from(latestByStudent.values());

    const container = document.getElementById("teacherDashboard");

    if (!students.length) return;

    const average = Math.round(
        students.reduce((sum, student) => sum + student.score, 0)
        / students.length
    );

    const analysis = QUESTIONS.map(question => {
        const incorrect = students.filter(student =>
            student.results.some(result =>
                result.questionId === question.id && !result.isCorrect
            )
        ).length;

        return { question, incorrect };
    });

    container.innerHTML = `
        <div class="panel">
            <h3>${escapeHTML(className)}</h3>
            <p>${students.length} siswa | Rata-rata skor ${average}%</p>
        </div>

        <div class="panel">
            <h3>Pemetaan Kesulitan Konsep</h3>

            ${analysis.map(item => {
                const percentage = Math.round(
                    item.incorrect / students.length * 100
                );

                return `
                    <div class="bar-row">
                        <div class="bar-label">
                            <strong>${escapeHTML(item.question.competency)}</strong>
                            <span>${percentage}%</span>
                        </div>
                        <div class="bar-track">
                            <div class="bar-fill" style="width:${percentage}%"></div>
                        </div>
                    </div>
                `;
            }).join("")}
        </div>

        <div class="panel">
            <h3>Daftar Siswa</h3>
            <div style="overflow-x:auto">
                <table class="student-table">
                    <thead>
                        <tr>
                            <th>Nama</th>
                            <th>Skor</th>
                            <th>Kesalahan</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${students.map(student => `
                            <tr>
                                <td>${escapeHTML(student.name)}</td>
                                <td>${student.score}%</td>
                                <td>${student.results.filter(
                                    result => !result.isCorrect
                                ).length}</td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}


// 14. DEMO DATA
// ==========================================

function seedDemoData() {
    const demoStudents = [
        {
            name: "Andi",
            studentClass: "XI RPL 3",
            answers: { 1: "A", 2: "C", 3: "B" }
        },
        {
            name: "Budi",
            studentClass: "XI RPL 3",
            answers: { 1: "B", 2: "A", 3: "A" }
        },
        {
            name: "Citra",
            studentClass: "XI RPL 3",
            answers: { 1: "B", 2: "C", 3: "B" }
        },
        {
            name: "Dina",
            studentClass: "XI RPL 3",
            answers: { 1: "D", 2: "D", 3: "C" }
        },
        {
            name: "Eka",
            studentClass: "XI RPL 3",
            answers: { 1: "B", 2: "C", 3: "D" }
        },
        {
            name: "Fajar",
            studentClass: "XI RPL 3",
            answers: { 1: "A", 2: "C", 3: "B" }
        },
        {
            name: "Gita",
            studentClass: "XI RPL 3",
            answers: { 1: "B", 2: "B", 3: "B" }
        },
        {
            name: "Hadi",
            studentClass: "XI RPL 3",
            answers: { 1: "C", 2: "C", 3: "A" }
        }
    ];

    const existing = getAttempts();

    const demoAttempts = demoStudents.map((student, index) => {
        const results = analyzeAnswers(student.answers);

        const correctCount = results.filter(
            result => result.isCorrect
        ).length;

        return {
            id: Date.now() + index,
            name: student.name,
            studentClass: student.studentClass,
            answers: student.answers,
            results,
            score: Math.round(
                correctCount / QUESTIONS.length * 100
            ),
            correctCount,
            totalQuestions: QUESTIONS.length,
            timestamp: Date.now() + index
        };
    });

    localStorage.setItem(
        APP_CONFIG.storageKey,
        JSON.stringify([...existing, ...demoAttempts])
    );

    renderTeacherDashboard();
}


// 15. MODAL INTERACTIONS
// ==========================================

document.getElementById("viewReport").addEventListener(
    "click",
    () => {
        resultModal.classList.remove("show");

        navigateTo("report");
    }
);


// 16. INITIALIZATION
// ==========================================

function initializeApp() {
    changeRole("student");
}

initializeApp();
