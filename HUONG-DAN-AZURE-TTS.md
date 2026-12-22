# HENGLISH STUDY 3.5 — cài đặt giọng Microsoft Azure Neural

## 1. Cập nhật GitHub
Giải nén bản vá. Thay `index.html` ở repository gốc, thêm `api/tts.js` vào thư mục `api` (giữ nguyên api/classroom.js, data.json, package.json, vercel.json và các file khác). Không xóa dữ liệu. Không đưa khóa Azure, SAS hoặc file .env lên GitHub.
Chưa cấu hình Azure, tất cả chức năng và giọng đọc trình duyệt vẫn dùng được.

## 2. Azure Speech
- Vào https://portal.azure.com/, tạo Speech resource ở khu vực có hỗ trợ, chọn Free F0 nếu phù hợp. Dùng resource riêng cho HENGLISH để hạn mức không bị các ứng dụng khác sử dụng chung.
- Trong Keys and Endpoint, sao chép Key 1 và Region (ví dụ eastus; dùng chính xác region resource của bạn).
- Microsoft công bố F0 có 500.000 ký tự Neural/tháng; giới hạn tốc độ gọi dịch vụ và điều kiện khu vực có thể thay đổi. Chi phí lưu trữ / mạng không đồng nhất với quota tạo voice.

## 3. Azure Blob Storage (cache dùng chung)
- Tạo Storage Account, tạo một container riêng (ví dụ `henglish-tts`), để access level Private.
- Tạo container SAS có quyền Read, Create, Write, HTTPS only và hạn sử dụng phù hợp. Sao chép toàn bộ Blob container SAS URL, dạng https://TENACCOUNT.blob.core.windows.net/henglish-tts?sv=...&sig=...
- Không cấp Delete cho SAS; không công khai container hoặc URL SAS. Khi SAS hết hạn, thay environment variable và redeploy. Không xóa thư mục usage trong tháng (đó là bộ đếm ngân sách).
- Blob lưu MP3 theo giọng, cao độ và câu. Tốc độ phát được điều chỉnh ở trình duyệt, không tạo MP3 mới chỉ vì đổi tốc độ. Azure Blob có thể tính phí lưu trữ, thao tác, truy xuất và băng thông; kiểm tra giá và đặt cảnh báo ngân sách.
- MP3 được tạo theo yêu cầu, không tạo trước toàn bộ kho câu. Chỉ gửi nội dung cần đọc lên Azure; không gửi cả hồ sơ người học. Với câu riêng tư, chọn giọng thiết bị.

## 4. Vercel
Trong Project > Settings > Environment Variables, thêm vào Production (và Preview nếu muốn):
| Biến | Giá trị |
|---|---|
| AZURE_SPEECH_KEY | Key 1 từ Speech resource |
| AZURE_SPEECH_REGION | Region, ví dụ eastus |
| AZURE_TTS_CACHE_CONTAINER_URL | Container SAS URL ở bước 3 |
| AZURE_TTS_MONTHLY_CHAR_LIMIT | 400000 (tùy chọn, mặc định 400000, tối đa 450000) |
Redeploy sau khi lưu biến. Phải cấu hình cả Speech và Blob; thiếu một trong hai, API sẽ không tạo giọng để tránh tiêu phí lặp lại.

## 5. Thử trên HENGLISH STUDY
Vào Cài đặt > Âm thanh > Giọng phát âm > Microsoft Azure Neural, chọn Jenny, Guy, Sonia hoặc Ryan rồi bấm Nghe thử.
Lần đầu một câu/giọng/cao độ có thể tải lâu hơn. Khi nghe lại, cache trên thiết bị hoặc cache dùng chung sẽ được ưu tiên. Nếu Azure lỗi, hết hạn mức, mất mạng, không có khóa, hoặc trình duyệt chặn phát tự động, HENGLISH chuyển giọng dự phòng trên thiết bị. Nhãn giọng được cập nhật khi phát. Bản vá giữ nhịp A/B/C/D nghỉ 1,2 giây.
Kiểm tra Network (DevTools) phản hồi POST /api/tts: 200 và X-TTS-Cache: MISS lần tạo đầu tiên, HIT khi dùng cache máy chủ; lần nghe lại trên cùng thiết bị có thể không gửi request. 503 nếu chưa cấu hình, 429 nếu hết ngân sách. Không chia sẻ ảnh chụp environment variables.

## 6. Ngân sách và bảo mật
API chỉ nhận 4 voice, giới hạn độ dài 1.500 ký tự, kiểm tra origin trình duyệt và dự trữ ngân sách toàn hệ thống bằng ETag của Blob. Bộ đếm bảo thủ (độ dài câu + 20 mỗi lần tạo, gồm cả lần tạo lỗi), không phải số liệu thanh toán chính xác của Azure. Cache hit không trừ bộ đếm. Không xóa dữ liệu usage khi thay SAS. Một số lượt tạo trùng đồng thời có thể tiêu thêm hạn mức, nhưng vẫn phải dự trữ ngân sách trước.
API vẫn là endpoint public: kiểm tra Origin không phải xác thực người dùng. Nếu triển khai công khai, nên bật rate limiting/WAF cho /api/tts và giới hạn quyền truy cập hoặc thêm xác thực phía máy chủ nếu có tài khoản học viên; cấu hình cảnh báo chi phí Azure Storage/Vercel. Dùng resource F0 riêng nếu mục tiêu là giới hạn chi phí tạo giọng. Không coi ngưỡng nội bộ là bảo đảm miễn phí toàn hệ thống.
Tối đa 500.000/60 ≈ 8.333 câu 60 ký tự theo phép tính lý thuyết, cho một phiên bản giọng mỗi câu. Nếu tạo cả 4 giọng hoặc đổi pitch, mỗi phiên bản phát sinh một lần tạo riêng. Ngưỡng nội bộ mặc định và phần dự phòng làm số câu thực tế thấp hơn.

## Kiểm thử
Cú pháp HTML/JS API, lựa chọn voice, cache hit/miss, quota, dừng/phát và fallback đã được kiểm tra bằng mô phỏng. Chưa gọi Azure thật (không có thông tin tài khoản/khóa Azure), chưa xác nhận phát âm thực tế trên từng trình duyệt. Font dùng Google Fonts với fallback cục bộ nếu mất mạng.
Nguồn tham khảo:
- https://learn.microsoft.com/en-us/azure/cognitive-services/speech-service/rest-text-to-speech
- https://azure.microsoft.com/en-gb/pricing/free-services/
- https://learn.microsoft.com/azure/ai-services/speech-service/speech-services-quotas-and-limits
