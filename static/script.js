/* ============================================================
   LPU SGPA & CGPA Calculator — Frontend Logic
   ============================================================ */

(() => {
    "use strict";

    // ─── DOM refs ───
    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => document.querySelectorAll(sel);

    const generateBtn       = $("#generateBtn");
    const numSubjectsInput   = $("#numSubjects");
    const semesterNumInput   = $("#semesterNumber");
    const subjectsContainer  = $("#subjectsContainer");
    const sgpaActions        = $("#sgpaActions");
    const calculateSGPABtn   = $("#calculateSGPA");
    const resetSGPABtn       = $("#resetSGPA");
    const sgpaResults        = $("#sgpaResults");

    const generateCGPABtn    = $("#generateCGPABtn");
    const cgpaNumSemInput    = $("#cgpaNumSemesters");
    const cgpaSemContainer   = $("#cgpaSemContainer");
    const cgpaActions        = $("#cgpaActions");
    const calculateCGPABtn   = $("#calculateCGPA");
    const resetCGPABtn       = $("#resetCGPA");
    const cgpaResults        = $("#cgpaResults");

    const clearHistoryBtn    = $("#clearHistory");
    const historyListEl      = $("#historyList");
    const chartCard          = $("#chartCard");
    const darkModeToggle     = $("#darkModeToggle");

    let sgpaChartInstance = null;

    // ─── DARK MODE ───
    const applyTheme = (light) => {
        document.body.classList.toggle("light", light);
        darkModeToggle.querySelector("i").className = light ? "fas fa-sun" : "fas fa-moon";
    };
    const savedTheme = localStorage.getItem("lpu_theme");
    if (savedTheme === "light") applyTheme(true);

    darkModeToggle.addEventListener("click", () => {
        const isLight = document.body.classList.toggle("light");
        darkModeToggle.querySelector("i").className = isLight ? "fas fa-sun" : "fas fa-moon";
        localStorage.setItem("lpu_theme", isLight ? "light" : "dark");
    });

    // ─── TABS ───
    $$(".tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            $$(".tab-btn").forEach((b) => b.classList.remove("active"));
            $$(".tab-content").forEach((c) => c.classList.remove("active"));
            btn.classList.add("active");
            $(`#tab-${btn.dataset.tab}`).classList.add("active");
            if (btn.dataset.tab === "history") renderHistory();
        });
    });

    // ─── GENERATE SUBJECT ROWS ───
    generateBtn.addEventListener("click", () => {
        const n = parseInt(numSubjectsInput.value);
        if (!n || n < 1 || n > 15) {
            alert("Please enter a valid number of subjects (1-15).");
            return;
        }
        subjectsContainer.innerHTML = "";
        for (let i = 1; i <= n; i++) {
            subjectsContainer.insertAdjacentHTML("beforeend", subjectRowHTML(i));
        }
        sgpaActions.classList.remove("hidden");
        sgpaResults.classList.add("hidden");
    });

    function subjectRowHTML(i) {
        return `
        <div class="subject-row" style="animation-delay:${i * 0.06}s">
            <div class="form-group">
                <span class="subject-number">Subject ${i}</span>
                <label>Subject Name</label>
                <input type="text" class="input subj-name" placeholder="e.g. Java" />
            </div>
            <div class="form-group">
                <label>Credits</label>
                <input type="number" class="input subj-credits" min="1" max="10" placeholder="4" />
            </div>
            <div class="form-group">
                <label>Marks (out of 100)</label>
                <input type="number" class="input subj-marks" min="0" max="100" placeholder="85" />
            </div>
        </div>`;
    }

    // ─── CALCULATE SGPA ───
    calculateSGPABtn.addEventListener("click", async () => {
        const rows = subjectsContainer.querySelectorAll(".subject-row");
        const subjects = [];
        let valid = true;

        rows.forEach((row, idx) => {
            const name = row.querySelector(".subj-name").value.trim() || `Subject ${idx + 1}`;
            const credits = parseFloat(row.querySelector(".subj-credits").value);
            const marks = parseFloat(row.querySelector(".subj-marks").value);

            if (!credits || credits <= 0 || isNaN(marks) || marks < 0 || marks > 100) {
                valid = false;
            } else {
                subjects.push({ name, credits, marks });
            }
        });

        if (!valid || subjects.length === 0) {
            alert("Please fill in all fields correctly. Credits must be > 0 and marks between 0-100.");
            return;
        }

        try {
            const res = await fetch("/calculate-sgpa", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ subjects }),
            });
            if (!res.ok) throw new Error("Server error");
            const data = await res.json();
            displaySGPAResults(data);

            // Save to history
            const semNum = parseInt(semesterNumInput.value) || 1;
            saveSemester(semNum, data.sgpa, data.total_credits, data.subjects);
        } catch (err) {
            alert("Something went wrong. Please try again.");
            console.error(err);
        }
    });

    // ─── DISPLAY SGPA RESULTS ───
    function gradeClass(grade) {
        const map = { O: "grade-O", "A+": "grade-Aplus", A: "grade-A", "B+": "grade-Bplus", B: "grade-B", C: "grade-C", F: "grade-F" };
        return map[grade] || "";
    }

    function displaySGPAResults(data) {
        const sgpaPercent = ((data.sgpa / 10) * 100).toFixed(1);
        let tableRows = data.subjects
            .map(
                (s) => `
            <tr>
                <td>${s.name}</td>
                <td>${s.marks}</td>
                <td><span class="grade-badge ${gradeClass(s.grade)}">${s.grade}</span></td>
                <td>${s.grade_point}</td>
                <td>${s.credits}</td>
                <td>${s.credit_points}</td>
            </tr>`
            )
            .join("");

        sgpaResults.innerHTML = `
        <div class="result-section">
            <div class="card glass">
                <div class="card-header"><h2><i class="fas fa-poll"></i> Result</h2></div>
                <div class="card-body">
                    <!-- Stats -->
                    <div class="sgpa-display">
                        <div class="stat-card highlight">
                            <div class="stat-value">${data.sgpa}</div>
                            <div class="stat-label">SGPA</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-value">${data.total_credits}</div>
                            <div class="stat-label">Total Credits</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-value">${data.total_credit_points}</div>
                            <div class="stat-label">Total Grade Points</div>
                        </div>
                    </div>

                    <!-- Progress bar -->
                    <div class="progress-wrapper">
                        <div class="progress-label">
                            <span>SGPA Progress</span>
                            <span>${data.sgpa} / 10</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill" id="sgpaProgressFill"></div>
                        </div>
                    </div>

                    <!-- Table -->
                    <div class="result-table-wrapper" id="resultTableWrapper">
                        <table class="result-table">
                            <thead>
                                <tr>
                                    <th>Subject</th>
                                    <th>Marks</th>
                                    <th>Grade</th>
                                    <th>GP</th>
                                    <th>Credits</th>
                                    <th>GP &times; Credits</th>
                                </tr>
                            </thead>
                            <tbody>${tableRows}</tbody>
                        </table>
                    </div>

                    <div class="result-actions">
                        <button class="btn btn-success btn-sm" id="exportPDF"><i class="fas fa-file-pdf"></i> Export as PDF</button>
                        <button class="btn btn-outline btn-sm" id="saveSemBtn"><i class="fas fa-save"></i> Saved to History</button>
                    </div>
                </div>
            </div>
        </div>`;

        sgpaResults.classList.remove("hidden");

        // Animate progress bar
        requestAnimationFrame(() => {
            const fill = $("#sgpaProgressFill");
            if (fill) fill.style.width = `${sgpaPercent}%`;
        });

        // Export PDF
        $("#exportPDF").addEventListener("click", () => exportResultPDF());
    }

    // ─── RESET SGPA ───
    resetSGPABtn.addEventListener("click", () => {
        subjectsContainer.innerHTML = "";
        sgpaActions.classList.add("hidden");
        sgpaResults.classList.add("hidden");
        numSubjectsInput.value = "";
    });

    // ─── CGPA SECTION ───
    generateCGPABtn.addEventListener("click", () => {
        const n = parseInt(cgpaNumSemInput.value);
        if (!n || n < 1 || n > 12) {
            alert("Enter a valid number of semesters (1-12).");
            return;
        }
        cgpaSemContainer.innerHTML = "";
        const history = getHistory();

        for (let i = 1; i <= n; i++) {
            const saved = history.find((h) => h.semester === i);
            cgpaSemContainer.insertAdjacentHTML(
                "beforeend",
                `<div class="cgpa-row" style="animation-delay:${i * 0.06}s">
                    <div class="form-group">
                        <span class="subject-number">Semester ${i}</span>
                        <label>SGPA</label>
                        <input type="number" class="input cgpa-sgpa" min="0" max="10" step="0.01" placeholder="8.5" value="${saved ? saved.sgpa : ""}" />
                    </div>
                    <div class="form-group">
                        <label>Total Credits</label>
                        <input type="number" class="input cgpa-credits" min="1" max="40" placeholder="22" value="${saved ? saved.totalCredits : ""}" />
                    </div>
                </div>`
            );
        }
        cgpaActions.classList.remove("hidden");
        cgpaResults.classList.add("hidden");
    });

    calculateCGPABtn.addEventListener("click", async () => {
        const rows = cgpaSemContainer.querySelectorAll(".cgpa-row");
        const semesters = [];
        let valid = true;

        rows.forEach((row, idx) => {
            const sgpa = parseFloat(row.querySelector(".cgpa-sgpa").value);
            const credits = parseFloat(row.querySelector(".cgpa-credits").value);
            if (isNaN(sgpa) || sgpa < 0 || sgpa > 10 || !credits || credits <= 0) {
                valid = false;
            } else {
                semesters.push({ semester_number: idx + 1, sgpa, total_credits: credits });
            }
        });

        if (!valid || semesters.length === 0) {
            alert("Please fill in all semester fields correctly.");
            return;
        }

        try {
            const res = await fetch("/calculate-cgpa", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ semesters }),
            });
            if (!res.ok) throw new Error("Server error");
            const data = await res.json();
            displayCGPAResults(data);
        } catch (err) {
            alert("Something went wrong. Please try again.");
            console.error(err);
        }
    });

    function displayCGPAResults(data) {
        let tableRows = data.semesters
            .map(
                (s) => `
            <tr>
                <td>Semester ${s.semester_number}</td>
                <td>${s.sgpa}</td>
                <td>${s.total_credits}</td>
                <td>${s.weighted_points}</td>
            </tr>`
            )
            .join("");

        const cgpaPercent = ((data.cgpa / 10) * 100).toFixed(1);

        cgpaResults.innerHTML = `
        <div class="result-section">
            <div class="card glass">
                <div class="card-header"><h2><i class="fas fa-trophy"></i> CGPA Result</h2></div>
                <div class="card-body">
                    <div class="sgpa-display">
                        <div class="stat-card highlight">
                            <div class="stat-value">${data.cgpa}</div>
                            <div class="stat-label">CGPA</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-value">${data.percentage}%</div>
                            <div class="stat-label">Percentage</div>
                        </div>
                        <div class="stat-card">
                            <div class="stat-value">${data.total_credits}</div>
                            <div class="stat-label">Total Credits</div>
                        </div>
                    </div>

                    <div class="progress-wrapper">
                        <div class="progress-label">
                            <span>CGPA Progress</span>
                            <span>${data.cgpa} / 10</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill" id="cgpaProgressFill"></div>
                        </div>
                    </div>

                    <div class="result-table-wrapper">
                        <table class="result-table">
                            <thead>
                                <tr>
                                    <th>Semester</th>
                                    <th>SGPA</th>
                                    <th>Credits</th>
                                    <th>Weighted Points</th>
                                </tr>
                            </thead>
                            <tbody>${tableRows}</tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>`;

        cgpaResults.classList.remove("hidden");

        requestAnimationFrame(() => {
            const fill = $("#cgpaProgressFill");
            if (fill) fill.style.width = `${cgpaPercent}%`;
        });
    }

    resetCGPABtn.addEventListener("click", () => {
        cgpaSemContainer.innerHTML = "";
        cgpaActions.classList.add("hidden");
        cgpaResults.classList.add("hidden");
        cgpaNumSemInput.value = "";
    });

    // ─── LOCAL STORAGE ───
    const STORAGE_KEY = "lpu_semester_history";

    function getHistory() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch {
            return [];
        }
    }

    function saveHistory(arr) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
    }

    function saveSemester(semNum, sgpa, totalCredits, subjects) {
        const history = getHistory();
        const idx = history.findIndex((h) => h.semester === semNum);
        const entry = { semester: semNum, sgpa, totalCredits, subjects, date: new Date().toISOString() };
        if (idx !== -1) {
            history[idx] = entry;
        } else {
            history.push(entry);
        }
        history.sort((a, b) => a.semester - b.semester);
        saveHistory(history);
    }

    function renderHistory() {
        const history = getHistory();
        if (history.length === 0) {
            historyListEl.innerHTML = '<p class="empty-state">No saved semesters yet. Calculate an SGPA and it will appear here.</p>';
            chartCard.style.display = "none";
            return;
        }

        historyListEl.innerHTML = history
            .map(
                (h) => `
            <div class="history-item">
                <div class="history-item-info">
                    <span class="history-sem-badge">Sem ${h.semester}</span>
                    <div>
                        <div class="history-sgpa">SGPA: ${h.sgpa}</div>
                        <div class="history-credits">${h.totalCredits} credits</div>
                    </div>
                </div>
                <div class="history-actions">
                    <button class="btn btn-sm btn-outline" onclick="window.__deleteHistory(${h.semester})"><i class="fas fa-trash"></i></button>
                </div>
            </div>`
            )
            .join("");

        // Show chart
        chartCard.style.display = "block";
        renderChart(history);
    }

    window.__deleteHistory = (sem) => {
        let history = getHistory();
        history = history.filter((h) => h.semester !== sem);
        saveHistory(history);
        renderHistory();
    };

    clearHistoryBtn.addEventListener("click", () => {
        if (confirm("Clear all saved semesters?")) {
            localStorage.removeItem(STORAGE_KEY);
            renderHistory();
        }
    });

    // ─── CHART ───
    function renderChart(history) {
        const ctx = $("#sgpaChart").getContext("2d");
        if (sgpaChartInstance) sgpaChartInstance.destroy();

        const labels = history.map((h) => `Sem ${h.semester}`);
        const dataPoints = history.map((h) => h.sgpa);

        // Gradient fill
        const gradient = ctx.createLinearGradient(0, 0, 0, 280);
        gradient.addColorStop(0, "rgba(124,58,237,0.4)");
        gradient.addColorStop(1, "rgba(124,58,237,0.02)");

        sgpaChartInstance = new Chart(ctx, {
            type: "line",
            data: {
                labels,
                datasets: [
                    {
                        label: "SGPA",
                        data: dataPoints,
                        fill: true,
                        backgroundColor: gradient,
                        borderColor: "#a78bfa",
                        borderWidth: 3,
                        pointBackgroundColor: "#7c3aed",
                        pointBorderColor: "#fff",
                        pointBorderWidth: 2,
                        pointRadius: 6,
                        pointHoverRadius: 8,
                        tension: 0.35,
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        min: 0,
                        max: 10,
                        ticks: { color: "#b0b0c8", stepSize: 1 },
                        grid: { color: "rgba(255,255,255,0.06)" },
                    },
                    x: {
                        ticks: { color: "#b0b0c8" },
                        grid: { color: "rgba(255,255,255,0.06)" },
                    },
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: "rgba(30,27,58,0.9)",
                        titleColor: "#a78bfa",
                        bodyColor: "#f0f0f0",
                        cornerRadius: 10,
                        padding: 12,
                    },
                },
            },
        });
    }

    // ─── PDF EXPORT ───
    function exportResultPDF() {
        const el = $("#resultTableWrapper");
        if (!el) return;

        // Build a clean clone for PDF
        const wrapper = document.createElement("div");
        wrapper.style.padding = "24px";
        wrapper.style.fontFamily = "Inter, sans-serif";
        wrapper.style.color = "#1e1b3a";
        wrapper.style.background = "#fff";

        const title = document.createElement("h2");
        title.textContent = `LPU SGPA Result — Semester ${semesterNumInput.value || 1}`;
        title.style.marginBottom = "16px";
        wrapper.appendChild(title);

        const tableClone = el.cloneNode(true);
        // Fix colours for PDF (white bg)
        tableClone.querySelectorAll("th").forEach((th) => { th.style.color = "#4c1d95"; th.style.background = "#ede9fe"; });
        tableClone.querySelectorAll("td").forEach((td) => { td.style.color = "#1e1b3a"; });
        tableClone.querySelectorAll(".grade-badge").forEach((b) => { b.style.color = "#1e1b3a"; });
        wrapper.appendChild(tableClone);

        // Retrieve SGPA from displayed stat
        const sgpaEl = document.querySelector(".stat-value");
        if (sgpaEl) {
            const p = document.createElement("p");
            p.style.marginTop = "16px";
            p.style.fontSize = "1.1rem";
            p.style.fontWeight = "700";
            p.textContent = `SGPA: ${sgpaEl.textContent}`;
            wrapper.appendChild(p);
        }

        const opt = {
            margin: 0.5,
            filename: `LPU_SGPA_Sem${semesterNumInput.value || 1}.pdf`,
            image: { type: "jpeg", quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { unit: "in", format: "a4", orientation: "portrait" },
        };
        html2pdf().set(opt).from(wrapper).save();
    }
})();
