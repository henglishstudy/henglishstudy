# Báo cáo triển khai P4.1–P4.7

Nguồn đối chiếu: bản index.html HENGLISH STUDY Dictation Update hiện hành, 3.461.979 byte. Code.gs không thay đổi.

| Hạng mục | Kết quả |
| --- | --- |
| P4.1 | Tách HTML shell, 19 lớp CSS, JS và 35 ảnh gốc thành tài nguyên riêng. |
| P4.2 | 47 module ESM factory theo nhóm core, engines, modules; giữ live dependencies và thứ tự khởi tạo. |
| P4.3 | Vite 7 + Terser, install/build reproducible với package-lock; không phát hành source maps. |
| P4.4 | 49 JS chunks production có hash; template iframe Listening chỉ tải sau khi mở đề. Module phụ thuộc đồng bộ vẫn eager; ảnh tải theo nhu cầu như cũ. |
| P4.5 | Minify/mangle biến/identifier; không đổi tên property, storage keys, IDs, endpoint, DOM selectors hay strings; không dùng obfuscation mạnh có nguy cơ phá ứng dụng. |
| P4.6 | API bridge Vercel server-only, secret qua environment, kiểm tra origin và dạng request, giới hạn payload, no-store, redirect Google allowlist; giữ nguyên giao thức và backend. |
| P4.7 | Build verification, thử browser và hồi quy các engine/backend trên fixture. Không deploy trực tiếp. |

- Production index.html: 20.851 byte (giảm khoảng 99,4% dung lượng riêng file HTML; không phải giảm tổng dung lượng ứng dụng 99,4%).
- Các CSS layer nguồn giữ nguyên nội dung/thứ tự, image WebP giữ nguyên bytes, HTML template Listening được giải mã đúng bytes.
- Build không chứa Code.gs, source map hay hook kiểm thử.
- npm audit: 0 lỗ hổng báo cáo tại lúc build.
- Browser Chromium: so sánh trang chủ cũ/mới ở 1440×900, nội dung giống nhau; chênh lệch hình ảnh không đáng kể. Các màn hình home, courses, exercises, flashcards, vocabulary, review, statistics, ecosystem, learning roadmap, settings, Listening Studio mở được. Một số text động có thể khác do thời gian và cập nhật đồng bộ.
- Chuyển bản cũ → bản mới trên cùng origin với session giả lập: giữ token nhớ đăng nhập và progress, không yêu cầu đăng nhập lại. Backend tests: kiểm tra giới hạn thời hạn token, thu hồi/cấp lại, đóng lớp, logout.
- Hồi quy LC trên fixture: 100/100 câu, 58 stages (46 nhóm/lượt khóa), 393 cue timestamps, quyền DRAFT/class ACL, không trả dữ liệu review trước khi nộp; nộp sớm, hai lần xác nhận, score rồi review, retry sai, chọn Part 2+4, resume, idempotent receipt, 54 nhóm luyện nghe, Dictation và Shadowing, lưu câu, TTS fallback.
- API mock: xác minh chặn origin sai, request sai dạng, redirect ngoài Google; secret không nằm ở frontend, API phản hồi no-store.
- Không chạy trên Google Sheets/thiết bị học viên thực hoặc deploy live. Trình duyệt, dữ liệu, proxy, host có thể có cấu hình riêng; nghiệm thu preview và kiểm tra domain production theo README.

Mức bảo vệ: View Source nhỏ và khó sao chép mã liền mạch; DevTools vẫn có thể đọc tài nguyên tải về. Giữ repo private và bảo vệ backend là cần thiết.
