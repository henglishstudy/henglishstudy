# HENGLISH STUDY — triển khai

1. Giải nén và cập nhật các file vào thư mục gốc repository GitHub hiện tại. Vercel dùng preset Other, không cần build command.
2. Nếu chưa cấu hình backend từ bản trước, cập nhật Code.gs trong Apps Script bằng bản đã cung cấp trước đó (không đưa Code.gs lên GitHub). Giữ Google Sheet ở chế độ riêng tư.
3. Apps Script > Project Settings > Script properties: tạo HENGLISH_PROXY_SECRET với chuỗi ngẫu nhiên dài ít nhất 32 ký tự. Deploy > Manage deployments > Edit > New version; Execute as Me, access Anyone. Sao chép URL /exec.
4. Vercel > Settings > Environment Variables: GAS_WEB_APP_URL = URL /exec; HENGLISH_PROXY_SECRET = đúng chuỗi ở Apps Script. Chọn Production và Redeploy. Không commit các giá trị này.
5. Kiểm tra trang chủ, dictation, lớp với mã đúng/sai, rời lớp, F12/Ctrl+U và chuột phải. Esc đóng màn hình bảo mật.

Nếu API chưa cấu hình hoặc lỗi, trang dùng data.json công khai; lớp cần backend hoạt động. Khi API hoạt động, dữ liệu lấy từ Sheet. Mã lớp cần ít nhất 8 ký tự, nên dùng mã ngẫu nhiên dài. Chặn phím chỉ là rào cản giao diện, không bảo mật mã nguồn frontend. Nếu dữ liệu riêng từng xuất hiện trên GitHub, cần xử lý lịch sử Git và đổi mã lớp. Chưa kiểm thử trên deployment thực tế.

Bản ZIP này giữ data.json công khai từ bản trước. Thay file đó bằng bản xuất công khai mới trước khi commit. Nếu GAS và các biến môi trường đã được cấu hình, không cần thay đổi hoặc deploy GAS lại khi chỉ cập nhật frontend.
