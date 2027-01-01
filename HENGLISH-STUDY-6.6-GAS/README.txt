HENGLISH STUDY 6.6 — CONNECTED CLASSROOM / GOOGLE APPS SCRIPT
=============================================================

A. TRIỂN KHAI GOOGLE APPS SCRIPT (KHÔNG CẦN XUẤT/NHẬP JSON)
1. Sao lưu project Apps Script và Spreadsheet trước khi thay đổi.
2. Mở project Apps Script hiện tại. Thay toàn bộ nội dung Code.gs bằng gas/Code.gs
   và file HTML có tên index bằng static/index.html. Giữ nguyên các file khác
   đang phục vụ hệ thống. Không tạo Code.gs thứ hai chứa các hàm trùng tên.
   SPREADSHEET_ID và các cấu hình gốc đã được giữ lại từ Code.gs bạn gửi.
3. Lưu project. Trong trình chỉnh sửa Apps Script, chọn hàm
   setupEducationEcosystem_ và Run một lần; cấp quyền nếu được hỏi.
   Mở Execution log để lấy mã giáo viên bắt đầu bằng T-. Cất riêng.
   Chạy lại setup không xóa dữ liệu hay thay mã. Nếu quên mã giáo viên,
   chạy rotateEducationTeacherCode_ trong editor; mã/phiên cũ bị thu hồi.
4. Deploy > Manage deployments > chọn deployment hiện tại > Edit (bút chì)
   > Version: New version > Deploy. Giữ quyền chạy và phạm vi người dùng
   phù hợp với cấu hình hiện tại. Với mô hình chạy bằng quyền chủ sở hữu,
   học viên không cần quyền mở trực tiếp Spreadsheet.
5. Mở URL Web App .../exec?view=app. URL .../exec không có view vẫn trả JSON
   công khai như bản gốc để tránh phá tích hợp cũ. Không đưa mã giáo viên
   vào URL, mã nguồn hay chia sẻ Spreadsheet chứa dữ liệu riêng tư.
6. Chọn Education Ecosystem trong Ôn tập & công cụ / Cá nhân.
   Đăng nhập giáo viên bằng mã T-. Tạo hoặc chọn lớp ACTIVE hiện có,
   thêm từng học viên và gửi RIÊNG mã cá nhân S- được cấp một lần.
   Content Studio: tạo bài -> thêm câu hỏi / đáp án / giải thích.
   Teacher Dashboard: chọn lớp, bài tập, cả lớp hoặc một học viên, hạn nộp;
   nhấn Giao bài trực tuyến. Theo dõi tỷ lệ nộp, điểm và chi tiết đáp án.
7. Học viên mở cùng URL, vào Education Ecosystem, đăng nhập bằng mã cá nhân
   (khác với mã lớp dùng chung cũ). Học viên tải lại dữ liệu để nhận bài,
   chọn đáp án, lưu nháp trực tiếp hoặc nộp bài. Điểm, hạn nộp, biên nhận
   do Code.gs xử lý. Bài nộp không được sửa; bài nháp có kiểm tra phiên bản.
   Mã lớp và các khóa học cũ vẫn hoạt động độc lập.
8. Học viên không cần mở Google Sheets. Giáo viên có thể cấp lại mã cá nhân;
   phiên đăng nhập cũ sẽ bị vô hiệu hóa. Không cấp quyền chỉnh sửa Sheet cho
   học viên. Nếu sử dụng giáo viên chung, người giữ mã T- có quyền toàn hệ thống.

B. GOOGLE SHEETS
DATA, CLASSES và các sheet đề thi gốc được giữ nguyên.
Tự tạo nếu chưa có: EDU_STUDENTS, EDU_QUIZZES, EDU_QUESTIONS,
EDU_ASSIGNMENTS, EDU_ASSIGNMENT_QUESTIONS, EDU_SUBMISSIONS.
Không đổi tên hoặc thứ tự cột, không chỉnh sửa trực tiếp khi web app đang ghi.
Lớp tạo trên web có mã lớp dùng chung; gán khóa học/bộ đề qua CLASSES như cũ.
Giới hạn ứng dụng: 100 học viên/lớp, 40 câu/bài, 200 bài soạn, 500 bài giao,
100 lớp; dùng tải lại, không phải đồng bộ đẩy tức thời. Theo dõi quota của GAS.
Dữ liệu học tập cá nhân giai đoạn 1–3 giữ cơ chế lưu cũ. Báo cáo giáo viên
mới chỉ theo dõi bài giao trực tuyến. Không tự sao chép dữ liệu giáo viên
cục bộ ở 6.5; Content Studio cho phép chọn bài đã soạn cục bộ để chép
trực tiếp lên Sheets. Bài nộp JSON cũ không tự chuyển.
 
C. TUỲ CHỌN
- gas/SmartSync.gs chỉ cần nếu bạn chưa có và muốn sử dụng tính năng đồng bộ
  bản sao lưu cá nhân tùy chọn của giai đoạn 3. Nếu đã cài, giữ bản hiện có.
- Hani Coach ngoại tuyến vẫn dùng được. AI online cần thiết lập Script
  Properties HS9_AI_ENABLED=true, HS9_OPENAI_KEY, HS9_OPENAI_MODEL.
  Có thể phát sinh chi phí API. Chỉ dữ liệu tổng hợp và câu hỏi được gửi;
  tuyệt đối không đặt khóa API vào HTML. Giới hạn 5 lượt/ngày mỗi mã,
  50 lượt/ngày toàn ứng dụng. Không cần AI để giao/nộp bài.
- Nếu chạy static/ ở hosting ngoài GAS, bộ PWA tiếp tục hỗ trợ shell offline.
  Chức năng lớp học trực tuyến cần proxy /api/classroom chuyển tiếp ecRpc
  theo cơ chế HENGLISH_PROXY_SECRET hiện có. ZIP không chứa server proxy.
  Để sử dụng ngay, chọn GAS Web App ?view=app như A.

D. KIỂM TRA
Node.js: chạy node tests/connected-backend.test.cjs,
node tests/connected-frontend.test.cjs, và các test khác trong tests/.
Các bài kiểm thử sử dụng mô phỏng dịch vụ Apps Script/DOM, không kết nối
Spreadsheet thật. Sau triển khai, nên tạo một lớp thử, hai học viên và một
bài tập, nộp từ một tài khoản rồi kiểm tra Sheet và Teacher Dashboard.
Chưa triển khai lên tài khoản Google của bạn, chưa xác nhận quota/thời gian
thực thi trên dữ liệu thật. Cần kiểm tra chức năng giao/nộp qua URL mới.
