document.addEventListener("DOMContentLoaded", async () => {
    requireLogin();
    setupHeaderUser();

    const result = getJSON(STORAGE_KEYS.result, null);
    if (!result) {
        window.location.href = "exams.html";
        return;
    }

    const safePercent = Math.min(Math.max(Number(result.percent) || 0, 0), 100);
    document.querySelector("#scorePercent").textContent = `${safePercent}%`;
    document.querySelector("#scorePoint").textContent = `${result.score || 0} / 10`;
    document.querySelector("#progressBar").style.width = `${safePercent}%`;
    document.querySelector("#correctCount").textContent = result.correct;
    document.querySelector("#wrongCount").textContent = result.wrong;
    document.querySelector("#totalCount").textContent = result.total;
    document.querySelector("#timeUsed").textContent = formatDuration(result.usedSeconds);
    document.querySelector("#timeLimit").textContent = `Thời lượng: ${result.examTimeMinutes || 0} phút`;
    document.querySelector("#resultTitle").textContent = `Kết quả: ${result.examTitle}`;
    document.querySelector("#submitMode").textContent = result.autoSubmit ? "Bài được tự động nộp khi hết giờ." : "Bài được nộp chủ động.";

    try {
        const examData = await fetchJSON(result.examFile);
        renderReview(examData.questions, result.userAnswers);
    } catch (error) {
        document.querySelector("#reviewList").innerHTML = `<article class="review-item wrong">Không tải được đáp án chi tiết.</article>`;
    }

    document.querySelector("#backHomeBtn").addEventListener("click", () => {
        localStorage.removeItem(STORAGE_KEYS.selectedExam);
        localStorage.removeItem(STORAGE_KEYS.userAnswers);
        localStorage.removeItem(STORAGE_KEYS.result);
        window.location.href = "exams.html";
    });
});

function renderReview(questions, userAnswers) {
    const reviewList = document.querySelector("#reviewList");

    reviewList.innerHTML = questions.map((question, index) => {
        const userAnswerIndex = userAnswers[index];
        const correctAnswerIndex = question.answer;
        const isCorrect = userAnswerIndex === correctAnswerIndex;
        const userAnswerText = userAnswerIndex === null || userAnswerIndex === undefined
            ? "Chưa chọn đáp án"
            : `${getAnswerLetter(userAnswerIndex)}. ${question.options[userAnswerIndex]}`;
        const correctAnswerText = `${getAnswerLetter(correctAnswerIndex)}. ${question.options[correctAnswerIndex]}`;

        return `
            <article class="review-item ${isCorrect ? "correct" : "wrong"}">
                <p class="review-question" id="review-question-${index}">Câu ${index + 1}: ${escapeHTML(question.question)}</p>
                <p class="answer-line ${isCorrect ? "correct-text" : "wrong-text"}"><strong>Đáp án của bạn:</strong> ${escapeHTML(userAnswerText)}</p>
                <p class="answer-line correct-text"><strong>Đáp án đúng:</strong> ${escapeHTML(correctAnswerText)}</p>
            </article>
        `;
    }).join("");
}

function escapeHTML(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}


function formatDuration(seconds) {
    const safeSeconds = Math.max(Number(seconds) || 0, 0);
    const minutes = Math.floor(safeSeconds / 60).toString().padStart(2, "0");
    const remainSeconds = Math.floor(safeSeconds % 60).toString().padStart(2, "0");
    return `${minutes}:${remainSeconds}`;
}
