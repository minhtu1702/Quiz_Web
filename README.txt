HỆ THỐNG THI TRẮC NGHIỆM TRỰC TUYẾN - WEB TĨNH

Cách chạy:
1. Mở thư mục bằng Visual Studio Code.
2. Chuột phải index.html hoặc html/login.html.
3. Chọn Open with Live Server.

Tài khoản mẫu:
- Username/email: admin
- Password: 123456

Cấu trúc thư mục:
- assets/bootstrap: thư viện Bootstrap local.
- css/style.css: style dùng chung như nền, font, header, footer, button, form, card.
- css/auth.css: style riêng cho đăng nhập và đăng ký.
- css/exams.css: style riêng cho trang chọn bài thi.
- css/quiz.css: style riêng cho trang làm bài.
- css/result.css: style riêng cho trang kết quả.
- js/common.js: hàm dùng chung như localStorage, đăng xuất, đọc JSON.
- js/login.js: validation và xử lý đăng nhập.
- js/register.js: validation và xử lý đăng ký.
- js/exams.js: tải danh sách đề thi từ JSON.
- js/quiz.js: hiển thị câu hỏi, đếm ngược, nộp bài, chấm điểm.
- js/result.js: hiển thị kết quả, thời gian làm bài và đáp án chi tiết.
- data: ngân hàng đề thi dạng JSON.
- img: logo và ảnh dùng trong website.

Ghi chú phiên bản v19:
- Đã bỏ các thuộc tính nâng cao như aria-label, aria-hidden, role để tránh khó giải thích khi bảo vệ bài.
- Vẫn giữ các phần dễ giải thích như thẻ semantic header, main, section, article, aside, footer.
- Vẫn giữ alt cho ảnh logo, label cho form, required và type=email để hỗ trợ accessibility cơ bản.
- Đã tối ưu header trên tablet và mobile: logo, menu và nút đăng xuất tự sắp xếp gọn hơn.
