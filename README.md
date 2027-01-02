# HENGLISH STUDY V4.8 — P5 Reading Engine V1 (nền V4.7)

## Cập nhật bắt buộc theo thứ tự

1. **Backup** Google Sheets hiện tại và Code.gs hiện tại (không xóa sheet hay mã học viên).
2. Nếu đã import workbook P5.1 `HENGLISH_STUDY_RC_Template.xlsx`, giữ nguyên 9 tab RC hiện có. Nếu chưa có, mở Excel trong Google Sheets, copy **chỉ 9 tab RC** sang spreadsheet chính hiện tại, tên và thứ tự header không đổi. Không Import → Replace spreadsheet. Không overwrite RC_ATTEMPTS, RC_RESPONSES, RC_BOOKMARKS có dữ liệu.
3. Mở Apps Script của spreadsheet chính, lưu bản Code.gs cũ. Dán toàn bộ file **HENGLISH_STUDY_P5_Code.gs** được gửi riêng vào đúng file mã hiện tại; không thêm một bản Code.gs thứ hai chứa tên hàm trùng. Nếu đã tùy chỉnh GAS sau bản V4.7, merge duy nhất nhánh rc.* trong ecRpc và phần Reading Engine V1 (RC_SCHEMA trở xuống), không thay đổi phần tùy chỉnh. Giữ nguyên CONFIG.SPREADSHEET_ID tại project đang chạy nếu khác file mẫu.
4. Save, chọn hàm `validateReadingData` → Run. Hàm chỉ đọc dữ liệu RC, log `valid:true` kèm số câu/nhóm/passage. Với Test 01: 100 câu, 49 nhóm, 27 passages. Không chạy setup hay rotate mã. 
5. Deploy → Manage deployments → chọn **deployment Web App cũ đang được Vercel gọi** → Edit → Version: New version → Deploy. Giữ Execute as / Who has access hiện tại, giữ URL /exec cũ và Script Properties. **Không tạo Apps Script mới, không đổi secret**.
6. Giải nén ZIP frontend vào thư mục root của repo GitHub hiện tại. Upload nội dung của ZIP (package.json, package-lock.json, index.html, api/, server/, src/, public/, scripts/, vite.config.js, vercel.json). Không upload node_modules, dist, Excel, Code.gs hay .env. Giữ repo private nếu có thể.
7. Push code; Vercel project cũ sẽ build. Giữ GAS_EXEC_URL, HENGLISH_PROXY_SECRET, ALLOWED_ORIGINS / HENGLISH_CLASSROOM_API và domain cũ. Install `npm ci`, build `npm run build`, Output Directory `dist`. 
8. Giáo viên đăng nhập → Luyện đề → TOEIC → Reading. Test 01 trong workbook P5.1 đang DRAFT/PRIVATE: giáo viên có thể preview, học viên chưa thấy. Khi sẵn sàng, đổi RC_TESTS.STATE thành PUBLISHED. ACCESS=PUBLIC cho tài khoản học viên (nếu không được giới hạn theo CLASSES); PRIVATE cần Test ID `ets2027-test01-reading` trong CLASSES.Test IDs (các ID phân cách bằng |) hoặc giao bài qua Education Ecosystem. Chưa công bố đề thì không cấp cho học viên.
9. Test trên Vercel preview với tài khoản thử (preview khác origin nên cần đăng nhập riêng). Khi promote production, kiểm tra học viên cũ trên đúng domain production được giữ mã đã nhớ, Listening / Dictation / Shadowing cũ vẫn hoạt động. Nếu cần rollback, chọn deployment Vercel cũ; backend P5 tương thích với action cũ.

## Các phần P5 đã triển khai

- **P5.2 – Reading Data API:** kết nối chính xác 9 tab RC, xác thực bằng session Education Ecosystem hiện hữu. Metadata và đề lấy từ sheet; đáp án, lời giải/evidence/vocabulary chỉ trả sau khi nộp. Validation dữ liệu read-only.
- **P5.3 – Reading Engine V1:** template Arial, 100 câu 101–200, Actual 75 phút, Practice chọn Part 5/6/7, directions, navigation, palette, flag, ảnh & text passage, zoom, retry image, Submit bất kỳ lúc nào với hai xác nhận, server-side grading.
- **P5.4 – TOEIC Hub:** khu Reading nằm trong TOEIC, không tạo app mới; tải iframe template theo nhu cầu. Danh sách đề, tiếp tục lượt đang làm, lịch sử và điểm cao nhất.
- **P5.5 – Review:** hiện điểm trước, sau đó mở đáp án và bộ lọc đúng/sai/chưa trả lời/marked/saved. Hiển thị lời giải, paraphrase, evidence, vocabulary nếu được nhập; ghi chú và bookmark cá nhân lưu RC_BOOKMARKS. Dữ liệu P5.1 chưa có explanations/vocab thì để trống, không tự sinh.
- **P5.6 – Đồng bộ và thống kê:** tự lưu theo STUDENT_ID/ATTEMPT_ID; optimistic revision ngăn ghi đè từ thiết bị khác; local draft phục hồi khi cùng revision; khóa sau khi nộp, receipt idempotent; thống kê theo Part và lịch sử trong Statistics. Thời gian Actual chạy theo server, không dừng khi đóng tab. Khi mất mạng đến hết hạn, chấm đáp án cuối cùng đã được máy chủ chấp nhận; không chấm câu gửi muộn. Lượt quá hạn được finalize khi mở lại hoặc tải báo cáo giao bài, không có cron riêng.
- **P5.7 – Education Ecosystem:** teacher giao Actual hoặc các Part Practice, cho cả lớp/HS chọn lọc, hạn nộp, ghi chú; một lượt nộp cho mỗi HS, student inbox và báo cáo riêng. Sử dụng EDU_ASSIGNMENTS với Status=RC_ACTIVE, Instructions lưu JSON có kind=RC, không đổi header và không trộn với assignment quiz cũ. Điểm Reading lưu RC_ATTEMPTS/RC_RESPONSES, không làm đầy EDU_SUBMISSIONS.

## Tạo đề Reading mới tiếp theo

Nhân bản **dòng** dữ liệu 6 tab nội dung RC_TESTS/RC_GROUPS/RC_PASSAGES/RC_QUESTIONS/RC_DIRECTIONS/RC_VOCABULARY (không nhân bản tab). Dùng TEST_ID và GROUP_ID / QUESTION_ID / PASSAGE_ID duy nhất, đủ 101–200, GROUP_ORDER liên tục, DIRECTION_SET_ID đúng, SCHEMA_VERSION=1, DURATION_MIN=75. DRAFT/PRIVATE cho đến khi chạy validateReadingData không lỗi. RC_ATTEMPTS / RC_RESPONSES / RC_BOOKMARKS là runtime, không nhập tay. Không sửa câu hỏi/đáp án và VERSION trên TEST_ID đã có người làm; muốn sửa nội dung đã phát hành, tạo TEST_ID mới để lịch sử cũ vẫn review được. RC_TESTS.TEST_SET_ID là metadata dùng để nhận diện bộ đề, không tự tạo bài thi kết hợp Listening+Reading 200 câu.

## Giới hạn và kiểm thử

Điểm là raw correct/total, không tự quy đổi điểm TOEIC 495. Ảnh từ Cloudinary vẫn phụ thuộc Internet và link gốc. Google Sheets + Apps Script phù hợp quy mô lớp nhỏ; kiểm tra tải thực tế trước khi phát hành hàng loạt. Không khẳng định đây là bản sao giao diện ETS chính thức; đây là giao diện mô phỏng Reading cho HENGLISH STUDY. Đã kiểm tra dữ liệu P5.1 và logic với mock Sheets, không kết nối/spoof tài khoản thật hay ghi vào spreadsheet của bạn. Xem QA_REPORT.md.

---

# Phụ lục: hướng dẫn nền Production V4.7 (áp dụng tiếp cho P5)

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

Không đặt prefix VITE_ cho bí mật. Không đặt bí mật trong index.html, src/, query string, GitHub, hoặc public/. Dùng đúng giá trị cũ, không reset secret/mã giáo viên/mã học viên. Với P5, bắt buộc cập nhật Code.gs và triển khai phiên bản mới trên chính GAS deployment cũ trước khi cập nhật frontend. Không chạy lại setupEducationEcosystem.

Nếu đang dùng API khác đã hoạt động, giữ handler riêng của bạn, hoặc dùng phương thức B.

### B. Đã có Worker/API proxy riêng (Cloudflare hoặc host khác)

Giữ nguyên Worker, secret, Apps Script deployment và allowlist đang có. Đặt biến build công khai **HENGLISH_CLASSROOM_API** trong Vercel bằng đúng HTTPS endpoint Worker đang dùng (hoặc sửa meta henglish-classroom-api trong index.html). Đây là URL công khai, không phải secret. Mặc định nếu không đặt biến này: /api/classroom. Không đặt GAS_EXEC_URL trực tiếp vào frontend.

Nếu chỉ dùng Worker này, không cần cấu hình lại secret cho Vercel function. Nếu đã có rewrite/route đặc thù, giữ nguyên cấu hình đó.

## 3. Dữ liệu và mã đăng nhập

- Giữ nguyên origin: giao thức HTTPS + hostname + port cũ. LocalStorage thuộc về origin, không thuộc về file index.html hay từng deployment. Bản này giữ nguyên key cũ, định dạng dữ liệu và session.
- Không xóa site data/cache theo cách xóa localStorage. Không đổi spreadsheet, tên sheet, IDs học viên/đề thi, secret hoặc cơ chế cấp mã.
- Phiên nhớ đăng nhập vẫn phải tuân theo thời hạn, trạng thái lớp, quyền truy cập, thu hồi mã và thao tác logout của backend cũ. Trình duyệt mới/ẩn danh hoặc domain khác không tự có phiên cũ.
- Toàn bộ dữ liệu đang nằm ở Google Sheets vẫn ở đó. Import 9 tab RC nếu chưa có; **không cần nhập lại đề LC**, transcript, timestamps hay tiến độ.
- Code.gs P5 được cung cấp riêng để dán vào Apps Script, không chứa trong ZIP frontend. Không chép Code.gs lên GitHub public.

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

Giữ repo private; nếu repo từng public, việc đổi private hoặc xóa file hiện tại không thể thu hồi bản sao cũ. Kiểm tra Git history, các deployment tĩnh cũ và URL Apps Script có thể phục vụ HTML cũ. Chỉ ngừng các deployment lỗi thời sau khi chắc chắn không còn học viên phụ thuộc. Không thay đổi deployment hoặc bí mật đang dùng chỉ để làm nhỏ View Source.

## 7. Phạm vi đảm bảo

Refactor giữ bản nguồn cũ, CSS theo thứ tự, dữ liệu ảnh và HTML nhúng đúng nội dung. Mã JS được di chuyển sang ESM factory; không chủ động thay chức năng học tập. Một số module lõi phải tải ngay để giữ các phụ thuộc đồng bộ; chỉ lazily load những tài nguyên an toàn (template đề, hình ảnh không cần ngay). Không khẳng định mọi trình duyệt, mọi API live đều đã được test: deployment Vercel và Google Sheet thực tế của bạn chưa bị sửa hoặc truy cập. Kiểm tra preview rồi production trước khi thay thế bản cũ.

Xem IMPLEMENTATION_REPORT.md để biết kết quả kiểm tra và giới hạn.
