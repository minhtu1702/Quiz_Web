document.addEventListener("DOMContentLoaded", async () => {
    requireLogin();
    setupHeaderUser();

    const grid = document.querySelector("#examGrid");
    const status = document.querySelector("#examStatus");
    const searchInput = document.querySelector("#searchExam");
    const clearButton = document.querySelector("#clearSearch");
    const searchForm = document.querySelector("#searchForm");

    let examList = [];

    function showExams(exams) {
        if (exams.length === 0) {
            grid.innerHTML = "";
            status.textContent = "Không tìm thấy bài thi phù hợp.";
            return;
        }

        status.textContent = `Hiển thị ${exams.length} bài thi.`;
        grid.innerHTML = exams.map(exam => `
            <article class="exam-card card-glass">
                <div>
                    <div class="exam-icon">${exam.icon}</div>
                    <h2 id="exam-${exam.id}">${exam.title}</h2>
                    <p>${exam.description}</p>
                    <div class="exam-meta">
                        <span class="badge-soft">${exam.questions} câu hỏi</span>
                        <span class="badge-soft">${exam.time} phút</span>
                    </div>
                </div>
                <button class="btn btn-primary mt-4" type="button" data-start-exam="${exam.id}" data-file="${exam.file}">
                    Vào thi
                </button>
            </article>
        `).join("");

        grid.querySelectorAll("[data-start-exam]").forEach(button => {
            button.addEventListener("click", () => {
                setJSON(STORAGE_KEYS.selectedExam, {
                    id: button.dataset.startExam,
                    file: button.dataset.file
                });
                localStorage.removeItem(STORAGE_KEYS.userAnswers);
                localStorage.removeItem(STORAGE_KEYS.result);
                window.location.href = "quiz.html";
            });
        });
    }

    function searchExams() {
        const keyword = searchInput.value.trim().toLowerCase();

        if (keyword === "") {
            showExams(examList);
            return;
        }

        const filteredExams = examList.filter(exam => {
            const title = exam.title.toLowerCase();
            const description = exam.description.toLowerCase();
            const id = exam.id.toLowerCase();
            return title.includes(keyword) || description.includes(keyword) || id.includes(keyword);
        });

        showExams(filteredExams);
    }

    try {
        examList = await fetchJSON("../data/exams.json");
        showExams(examList);

        searchInput.addEventListener("input", searchExams);

        clearButton.addEventListener("click", () => {
            searchInput.value = "";
            showExams(examList);
            searchInput.focus();
        });

        searchForm.addEventListener("submit", event => {
            event.preventDefault();
            searchExams();
        });
    } catch (error) {
        status.textContent = "Không tải được danh sách bài thi. Hãy chạy bằng Live Server.";
    }
});
