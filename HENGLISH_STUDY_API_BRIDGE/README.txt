HENGLISH STUDY — API BRIDGE
===========================
Lỗi cũ do frontend gọi /api/classroom nhưng host tĩnh không có endpoint.
Không đưa HENGLISH_PROXY_SECRET, mã giáo viên/học viên vào HTML hoặc Git.

A. Dùng Cloudflare Worker độc lập với bất kỳ host HTTPS nào (khuyến nghị khi host chưa rõ)
1. Cập nhật Code.gs vào đúng dự án GAS cũ. Không chạy lại setupEducationEcosystem, không đổi EDU secret/hash, không đổi sheet.
2. Trong Project Settings > Script Properties đặt HENGLISH_PROXY_SECRET.
   Dùng khóa ngẫu nhiên từ trình quản lý mật khẩu, 32–64 ký tự trở lên.
   Nếu đã có khóa đủ mạnh, dùng lại. Không dùng T- hay S- code.
3. Cập nhật deployment GAS cũ với phiên bản mới, Execute as Me, quyền truy cập Anyone (không yêu cầu tài khoản Google).
   Copy URL https://script.google.com/macros/s/.../exec (không ?view=app).
4. Cloudflare Workers & Pages > Create Worker. Mở Edit code, thay mã bằng nội dung classroom-worker.mjs, Deploy.
5. Settings > Variables and Secrets:
   GAS_EXEC_URL          Text: URL GAS từ bước 3
   HENGLISH_PROXY_SECRET Secret: đúng khóa ở bước 2
   ALLOWED_ORIGINS       Text: origin website chính xác, ví dụ https://your-site.example
   Nhiều origin thì ngăn cách dấu phẩy; không dùng *, không thêm đường dẫn hoặc / cuối.
   Deploy thay đổi.
6. Mở https://<worker>.<account>.workers.dev/api/classroom
   Kết quả mong đợi {"ok":true,"service":"henglish-classroom","apiVersion":1}
   (URL ví dụ; thay bằng URL worker thực tế).
7. Sửa đúng dòng meta trong index.html mới:
   <meta name="henglish-classroom-api" content="/api/classroom">
   thành
   <meta name="henglish-classroom-api" content="https://<worker>.<account>.workers.dev/api/classroom">
   Không sửa phần khác. Upload index.html đã chỉnh lên host hiện tại.
8. Mở trang trực tiếp qua HTTPS, tải lại/ẩn danh. Thử mã T-, S- bằng hai cửa sổ riêng.

B. Nếu dùng Cloudflare Pages với Git/Wrangler và muốn cùng tên miền
1. Làm bước A1–A3.
2. Copy pages/functions/api/classroom.js tới thư mục functions/api/classroom.js tại gốc project Pages (nằm ngoài output directory nếu có).
3. Nếu project chưa có _routes.json, copy pages/_routes.json tới thư mục static build output. Nếu đã có, không ghi đè, chỉ bảo đảm /api/classroom được include và không bị exclude.
4. Pages project > Settings > Variables and Secrets: đặt GAS_EXEC_URL và HENGLISH_PROXY_SECRET như A5; ALLOWED_ORIGINS có thể để trống nếu chỉ gọi cùng domain.
5. Deploy project bằng Git hoặc Wrangler, đặt index.html mới tại nơi phục vụ website. Không thay meta, giữ content="/api/classroom".
6. Kiểm tra https://<website>/api/classroom phải trả JSON health như A6. Không dùng cách upload ZIP static qua dashboard cho Pages Functions.

C. Mã lỗi kiểm tra
BRIDGE_CONFIG: thiếu/không đúng biến môi trường, URL phải là /exec, secret ít nhất 32 ký tự.
GAS_SECRET: khóa giữa GAS và proxy chưa khớp.
GAS_ACCESS / UPSTREAM_NON_JSON: GAS chưa public/đang chuyển tới trang yêu cầu login.
GAS_VERSION / GAS_REQUEST: kiểm tra deployment GAS đã cập nhật Code.gs mới.
ORIGIN_DENIED: ALLOWED_ORIGINS không khớp exact origin website.
404 / NO_ROUTE: sai đường dẫn hoặc proxy chưa được host/deploy.
UPSTREAM_TIMEOUT: kiểm tra trạng thái máy chủ; không gửi lặp thao tác ghi ngay.
Mã học viên sai vẫn báo lỗi xác thực từ GAS, không bị đánh đồng với lỗi kết nối.

Auth và quyền dữ liệu vẫn được kiểm tra trong Code.gs. Không dùng JSONP, no-cors, hoặc public Spreadsheet.
Browser không gửi cookie hoặc phụ thuộc login Google. Các trình duyệt hiện đại có fetch/HTTPS được hỗ trợ;
audio và microphone vẫn phụ thuộc trình duyệt. Kiểm thử thực tế trên URL triển khai của bạn vẫn cần.
Không lưu worker secret trong .env public hoặc source. Không commit secrets. Có thể bật rate limit /api/classroom ở host khi dùng cho nhiều học viên.
