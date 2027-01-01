# HENGLISH STUDY — Production V4.7

Bản tách kiến trúc frontend, giữ các engine, DOM, CSS, ID dữ liệu, giao thức API và định dạng localStorage của bản HENGLISH STUDY trước đó. Không phải thiết kế lại giao diện. Không thay Google Sheets, không đổi Code.gs, không tạo mã học viên mới.

## 1. Cập nhật GitHub → Vercel an toàn

1. Sao lưu repo hiện tại (tạo branch/tag trước khi cập nhật). Ghi lại tên miền Vercel hiện tại, URL API lớp học và các Environment Variables đang dùng. Nên đặt GitHub repo ở chế độ **Private**.
2. Giải nén ZIP. Đưa **các file và thư mục bên trong ZIP** vào thư mục gốc dự án GitHub (cùng cấp package.json). Thay index.html cũ; giữ cây thư mục. Không upload ZIP nguyên khối, không thêm node_modules, dist hoặc file .env chứa bí mật.
3. Nếu repo cũ có tài nguyên ngoài index.html (favicon, manifest, service worker, hình ảnh riêng, v.v.), bảo toàn chúng trong public/ và kiểm tra chính sách cache. Nếu có API /api/classroom hoặc vercel.json đã tùy chỉnh, so sánh và hợp nhất thiết lập cũ; đừng ghi đè mất cấu hình riêng của bạn.
4. Commit lên branch Vercel đang theo dõi. Trong **chính project Vercel cũ**, chọn framework Vite, Node.js 22.x hoặc 24.x, Root Directory là thư mục chứa package.json, Install Command `npm ci`, Build Command `npm run build`, Output Directory `dist`. vercel.json đã cấu hình sẵn các giá trị chính.
5. Giữ nguyên tên miền production cũ. Deploy preview trước khi promote nếu có thể (phiên đăng nhập localStorage của domain production không tự chuyển sang domain preview).
6. Sau khi deploy, thử mở chính URL production đã dùng trước đây ở một trình duyệt có mã HS đang được nhớ. Kiểm tra hồ sơ, tiến độ, TOEIC Listening, Dictation General/TOEIC, lớp học, rồi kiểm tra nút logout. Nếu có sự cố, rollback deployment Vercel trước đó, không xóa localStorage.

## 2. Kết nối Education Ecosystem: chọn đúng phương thức đang dùng

### A. Đã dùng Vercel /api/classroom (mặc định)

Bản này có sẵn api/classroom.js và server/classroom-bridge.mjs tương thích giao thức hiện tại, với kiểm tra nguồn request, danh sách RPC cho phép và phản hồi không cache.

Giữ nguyên **các giá trị đã cấu hình** trong Vercel Settings → Environment Variables:

| Tên | Giá trị |
| --- | --- |
| GAS_EXEC_URL | URL /exec Apps Script hiện đang chạy |
| HENGLISH_PROXY_SECRET | Bí mật bridge hiện dùng, phải khớp phía GAS |
| ALLOWED_ORIGINS | Danh sách origin HTTPS được cho phép nếu có; cùng origin được chấp nhận mặc định |

Không đặt prefix VITE_ cho bí mật. Không đặt bí mật trong index.html, src/, query string, GitHub, hoặc public/. Dùng đúng giá trị cũ, không reset secret/mã giáo viên/mã học viên. Không cần chạy setupEducationEcosystem hoặc redeploy GAS chỉ vì cập nhật frontend.

Nếu đang dùng API khác đã hoạt động, giữ handler riêng của bạn, hoặc dùng phương thức B.

### B. Đã có Worker/API proxy riêng (Cloudflare hoặc host khác)

Giữ nguyên Worker, secret, Apps Script deployment và allowlist đang có. Đặt biến build công khai **HENGLISH_CLASSROOM_API** trong Vercel bằng đúng HTTPS endpoint Worker đang dùng (hoặc sửa meta henglish-classroom-api trong index.html). Đây là URL công khai, không phải secret. Mặc định nếu không đặt biến này: /api/classroom. Không đặt GAS_EXEC_URL trực tiếp vào frontend.

Nếu chỉ dùng Worker này, không cần cấu hình lại secret cho Vercel function. Nếu đã có rewrite/route đặc thù, giữ nguyên cấu hình đó.

## 3. Dữ liệu và mã đăng nhập

- Giữ nguyên origin: giao thức HTTPS + hostname + port cũ. LocalStorage thuộc về origin, không thuộc về file index.html hay từng deployment. Bản này giữ nguyên key cũ, định dạng dữ liệu và session.
- Không xóa site data/cache theo cách xóa localStorage. Không đổi spreadsheet, tên sheet, IDs học viên/đề thi, secret hoặc cơ chế cấp mã.
- Phiên nhớ đăng nhập vẫn phải tuân theo thời hạn, trạng thái lớp, quyền truy cập, thu hồi mã và thao tác logout của backend cũ. Trình duyệt mới/ẩn danh hoặc domain khác không tự có phiên cũ.
- Toàn bộ dữ liệu đang nằm ở Google Sheets vẫn ở đó. Chỉ upload frontend; **không cần nhập lại đề LC**, transcript, timestamps hay tiến độ.
- Không có file Code.gs trong ZIP vì backend giữ nguyên. Không chép Code.gs lên GitHub public.

## 4. Cấu trúc dự án

- index.html: shell, cấu hình endpoint công khai, DOM nguyên bản.
- src/main.js: registry khởi tạo theo đúng thứ tự và lớp tương thích mở rộng.
- src/core/: dịch vụ nền, trạng thái, lưu dữ liệu.
- src/engines/: engine thực thi.
- src/modules/: các module giao diện, học tập và Listening; factory dùng tham chiếu sống để giữ tương thích với engine cũ.
- src/styles/: 19 lớp CSS theo đúng thứ tự.
- public/media/: 35 ảnh gốc, tên theo mã hash.
- src/modules/listening/: engine Listening và template iframe; template chỉ import khi mở đề.
- api/ và server/: bridge server-side, tách khỏi build public.
- scripts/: manifest đối chiếu và kiểm tra build.
- vite.config.js: build minified, mangled identifiers, hashed chunks, không xuất source map.
- vercel.json: build settings, cache cho file hash và API no-store.

## 5. Kiểm tra local

```sh
npm ci
npm run build
npm test
npm run preview
```

Preview kiểm tra frontend production; để thử API cùng origin cần Vercel dev / Vercel preview có Environment Variables, hoặc endpoint Worker hiện hữu. npm test kiểm tra cấu trúc build, hash ảnh/template/CSS nguồn, storage keys và bridge bằng mock (không gọi Google Sheets thật).

## 6. Bảo vệ mã nguồn: kỳ vọng đúng

View Source chỉ đọc shell và tham chiếu assets. Phần JS/CSS được tách thành module, bundle nhỏ, tên có hash, minify/mangle, không có source map. Đây là **giảm khả năng sao chép tiện tay, không phải mã hóa bí mật**: mọi nội dung chạy trên trình duyệt đều có thể bị kiểm tra. Không dùng anti-DevTools/disable right-click vì dễ ảnh hưởng người học. Logic nhạy cảm và quyền truy cập phải do backend thực thi.

Giữ repo private; nếu repo từng public, việc đổi private hoặc xóa file hiện tại không thể thu hồi bản sao cũ. Kiểm tra Git history, các deployment tĩnh cũ và URL Apps Script có thể phục vụ HTML cũ. Chỉ ngừng các deployment lỗi thời sau khi chắc chắn không còn học viên phụ thuộc. Không thay đổi backend đang hoạt động chỉ để làm nhỏ View Source.

## 7. Phạm vi đảm bảo

Refactor giữ bản nguồn cũ, CSS theo thứ tự, dữ liệu ảnh và HTML nhúng đúng nội dung. Mã JS được di chuyển sang ESM factory; không chủ động thay chức năng học tập. Một số module lõi phải tải ngay để giữ các phụ thuộc đồng bộ; chỉ lazily load những tài nguyên an toàn (template đề, hình ảnh không cần ngay). Không khẳng định mọi trình duyệt, mọi API live đều đã được test: deployment Vercel và Google Sheet thực tế của bạn chưa bị sửa hoặc truy cập. Kiểm tra preview rồi production trước khi thay thế bản cũ.

Xem IMPLEMENTATION_REPORT.md để biết kết quả kiểm tra và giới hạn.
