let examData = null;
let currentIndex = 0;
let userAnswers = [];
let remainingSeconds = 0;
let totalSeconds = 0;
let timerId = null;
let isSubmitted = false;

document.addEventListener("DOMContentLoaded", async () => {
    requireLogin();
    setupHeaderUser();

    const selectedExam = getJSON(STORAGE_KEYS.selectedExam, null);
    if (!selectedExam) {
        window.location.href = "exams.html";
        return;
    }

    try {
        examData = await fetchJSON(selectedExam.file);
        if (!examData.questions || examData.questions.length === 0) {
            throw new Error("Đề thi chưa có câu hỏi");
        }
        userAnswers = new Array(examData.questions.length).fill(null);
        totalSeconds = Number(examData.time || 1) * 60;
        remainingSeconds = totalSeconds;
        document.querySelector("#examTitle").textContent = examData.title;
        renderQuestionMap();
        renderQuestion();
        startTimer();
        bindQuizEvents();
    } catch (error) {
        document.querySelector("#quizMain").innerHTML = `<section class="question-card card-glass"><h1>Không tải được đề thi</h1><p>Hãy chạy dự án bằng Live Server để Fetch đọc được file JSON.</p><a class="btn btn-primary" href="exams.html">Về trang chủ</a></section>`;
    }
});

function bindQuizEvents() {
    document.querySelector("#prevBtn").addEventListener("click", () => {
        if (currentIndex > 0) {
            currentIndex--;
            renderQuestion();
        }
    });

    document.querySelector("#nextBtn").addEventListener("click", () => {
        if (currentIndex < examData.questions.length - 1) {
            currentIndex++;
            renderQuestion();
        }
    });

    document.querySelector("#submitBtn").addEventListener("click", () => {
        const confirmSubmit = confirm("Bạn có chắc chắn muốn nộp bài?");
        if (confirmSubmit) submitQuiz();
    });
}

function renderQuestion() {
    const question = examData.questions[currentIndex];
    const questionTitle = document.querySelector("#questionTitle");
    const questionText = document.querySelector("#questionText");
    const optionsList = document.querySelector("#optionsList");
    const prevBtn = document.querySelector("#prevBtn");
    const nextBtn = document.querySelector("#nextBtn");

    questionTitle.textContent = `Câu ${currentIndex + 1} / ${examData.questions.length}`;
    questionText.textContent = question.question;

    optionsList.innerHTML = question.options.map((option, index) => {
        const inputId = `q-${currentIndex}-option-${index}`;
        const checked = userAnswers[currentIndex] === index ? "checked" : "";
        const selected = userAnswers[currentIndex] === index ? "selected" : "";
        return `
            <li class="option-item">
                <label class="${selected}" for="${inputId}">
                    <input id="${inputId}" type="radio" name="answer" value="${index}" ${checked}>
                    <span class="option-prefix">${getAnswerLetter(index)}.</span>
                    <span class="option-text">${escapeHTML(option)}</span>
                </label>
            </li>
        `;
    }).join("");

    optionsList.querySelectorAll("input[name='answer']").forEach(input => {
        input.addEventListener("change", () => {
            userAnswers[currentIndex] = Number(input.value);
            setJSON(STORAGE_KEYS.userAnswers, userAnswers);
            renderQuestionMap();
            renderQuestion();
        });
    });

    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === examData.questions.length - 1;
    renderQuestionMap();
}

function renderQuestionMap() {
    const map = document.querySelector("#questionMap");
    map.innerHTML = examData.questions.map((_, index) => {
        const classes = ["question-number"];
        if (index === currentIndex) classes.push("active");
        if (userAnswers[index] !== null) classes.push("answered");
        return `<button type="button" class="${classes.join(" ")}" data-index="${index}">${index + 1}</button>`;
    }).join("");

    map.querySelectorAll("button").forEach(button => {
        button.addEventListener("click", () => {
            currentIndex = Number(button.dataset.index);
            renderQuestion();
        });
    });
}

function startTimer() {
    updateTimer();
    timerId = setInterval(() => {
        remainingSeconds--;
        updateTimer();
        if (remainingSeconds <= 0) {
            clearInterval(timerId);
            submitQuiz(true);
        }
    }, 1000);
}

function updateTimer() {
    const timer = document.querySelector("#timer");
    const minutes = Math.floor(Math.max(remainingSeconds, 0) / 60).toString().padStart(2, "0");
    const seconds = Math.max(remainingSeconds, 0) % 60;
    timer.textContent = `${minutes}:${seconds.toString().padStart(2, "0")}`;
    timer.classList.toggle("danger", remainingSeconds <= 60);
}

function submitQuiz(autoSubmit = false) {
    if (isSubmitted) return;
    isSubmitted = true;
    clearInterval(timerId);

    let correctCount = 0;
    examData.questions.forEach((question, index) => {
        if (userAnswers[index] === question.answer) correctCount++;
    });

    const usedSeconds = Math.max(totalSeconds - remainingSeconds, 0);

    const result = {
        examId: examData.id,
        examTitle: examData.title,
        examFile: getJSON(STORAGE_KEYS.selectedExam, {}).file,
        total: examData.questions.length,
        correct: correctCount,
        wrong: examData.questions.length - correctCount,
        percent: Math.round((correctCount / examData.questions.length) * 100),
        score: Number(((correctCount / examData.questions.length) * 10).toFixed(1)),
        examTimeMinutes: Number(examData.time || 1),
        totalSeconds,
        usedSeconds,
        remainingSeconds: Math.max(remainingSeconds, 0),
        userAnswers,
        autoSubmit,
        submittedAt: new Date().toISOString()
    };

    setJSON(STORAGE_KEYS.result, result);
    window.location.href = "result.html";
}

function escapeHTML(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}
