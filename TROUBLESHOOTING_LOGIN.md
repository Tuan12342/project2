# 🔧 Hướng Dẫn Khắc Phục Lỗi Đăng Nhập

## ✅ Hệ Thống Đã Sẵn Sàng

Backend API đang hoạt động bình thường trên **http://localhost:5000**
Frontend đang chạy trên **http://localhost:3000**

## 🔑 Tài Khoản Test

**Mật khẩu cho TẤT CẢ tài khoản:** `password123`

| Email | Vai Trò |
|-------|---------|
| `student1@test.com` | Student |
| `teacher1@test.com` | Instructor |
| `admin@test.com` | Admin |

## 🚀 Cách Đăng Nhập

### 1. Mở Trình Duyệt
Truy cập: **http://localhost:3000/auth/login**

### 2. Nhập Thông Tin
- **Email:** `student1@test.com`
- **Password:** `password123`

### 3. Click "Sign in"

## 🐛 Nếu Gặp Lỗi

### Lỗi: "Login failed" / "Invalid credentials"

**Nguyên nhân:** Backend có thể đã bị crash hoặc restart

**Giải pháp:**
```powershell
# Mở PowerShell và chạy lệnh sau để restart backend:
cd E:\8\Project-IT4409-Group18\backend
npm run dev
```

Sau đó thử login lại.

### Lỗi: "Network Error" / Cannot connect

**Kiểm tra:**
1. Backend có đang chạy không?
   ```powershell
   netstat -ano | findstr :5000
   ```
   Nếu không có kết quả, backend chưa chạy.

2. Frontend có đang chạy không?
   ```powershell
   netstat -ano | findstr :3000
   ```

**Khởi động lại:**
```powershell
# Terminal 1: Backend
cd E:\8\Project-IT4409-Group18\backend
npm run dev

# Terminal 2: Frontend  
cd E:\8\Project-IT4409-Group18\frontend
npm run dev
```

### Lỗi: Port 5000 bị chiếm dụng

**Giải pháp:**
```powershell
# Kill process đang dùng port 5000
$p = Get-NetTCPConnection -LocalPort 5000 -State Listen -ErrorAction SilentlyContinue
if($p) { Stop-Process -Id $p.OwningProcess -Force }

# Khởi động lại backend
cd E:\8\Project-IT4409-Group18\backend
npm run dev
```

### Lỗi: "Token expired" / Tự động logout

**Nguyên nhân:** JWT token hết hạn (7 ngày)

**Giải pháp:** Đăng nhập lại

### Lỗi: Browser Console hiển thị CORS error

**Kiểm tra:**
1. Mở Developer Tools (F12)
2. Xem tab Console
3. Nếu thấy lỗi CORS:
   - Đảm bảo backend đang chạy
   - Restart cả frontend và backend

## 🧪 Test API Trực Tiếp (Không Dùng Frontend)

### Test với PowerShell:
```powershell
$body = @{ 
    email = "student1@test.com"
    password = "password123"  
} | ConvertTo-Json

$response = Invoke-RestMethod `
    -Uri "http://localhost:5000/api/auth/signin" `
    -Method POST `
    -Body $body `
    -ContentType "application/json"

# Hiển thị kết quả
$response
```

Nếu lệnh này hoạt động mà frontend không hoạt động, vấn đề nằm ở frontend.

### Test với curl:
```bash
curl -X POST http://localhost:5000/api/auth/signin \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"student1@test.com\",\"password\":\"password123\"}"
```

### Response thành công:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "name": "Nguyễn Văn A",
    "email": "student1@test.com",
    "role": "student"
  }
}
```

## 🔍 Debug Frontend

### 1. Mở Browser Developer Tools (F12)

### 2. Kiểm tra tab Network:
- Khi click "Sign in", xem có request nào được gửi không
- Kiểm tra request URL: phải là `http://localhost:5000/api/auth/signin`
- Kiểm tra request method: phải là `POST`
- Kiểm tra request body: phải có email và password

### 3. Kiểm tra tab Console:
- Xem có lỗi JavaScript nào không
- Xem có lỗi CORS nào không

### 4. Kiểm tra LocalStorage:
- Mở tab Application (hoặc Storage)
- Xem LocalStorage
- Sau khi login thành công phải có:
  - `auth_token`: JWT token
  - `user_data`: Thông tin user

## 📋 Checklist Trước Khi Login

- [ ] Backend đang chạy (port 5000)
- [ ] Frontend đang chạy (port 3000)
- [ ] Database containers đang chạy (`docker ps`)
- [ ] Browser không có cache cũ (thử Incognito mode)
- [ ] Sử dụng đúng mật khẩu: `password123`
- [ ] Endpoint đúng: `/api/auth/signin` (không phải `/login`)

## 🔄 Reset Hoàn Toàn

Nếu mọi thứ đều không hoạt động:

```powershell
# 1. Stop tất cả
# Ctrl+C trong các terminal đang chạy npm

# 2. Kill tất cả process node
taskkill /F /IM node.exe

# 3. Restart Docker containers
cd E:\8\Project-IT4409-Group18
docker-compose restart

# 4. Chờ 5 giây
Start-Sleep -Seconds 5

# 5. Start backend
cd E:\8\Project-IT4409-Group18\backend
npm run dev

# 6. Mở terminal mới, start frontend
cd E:\8\Project-IT4409-Group18\frontend
npm run dev

# 7. Mở browser tại http://localhost:3000/auth/login
```

## 📞 Hỗ Trợ Nâng Cao

### Xem Backend Logs
Backend logs sẽ hiển thị trong terminal đang chạy `npm run dev`

### Xem Database
1. Mở pgAdmin: http://localhost:5050
2. Login: `admin@admin.com` / `admin`
3. Kết nối server với host: `postgres` / port: `5432`

### Test Database Connection
```powershell
docker exec online-course-db psql -U postgres -d online_course -c "SELECT email, role FROM users;"
```

## ✅ Xác Nhận Login Thành Công

Sau khi login thành công:
- Student: Chuyển về trang chủ `/`
- Teacher: Chuyển về `/instructor/courses`
- Admin: Chuyển về `/admin/system`

Token sẽ được lưu trong localStorage và tự động attach vào các request sau đó.

## 🎯 Các Bước Đăng Nhập Cụ Thể

1. ✅ Mở http://localhost:3000/auth/login
2. ✅ Nhập email: `student1@test.com`
3. ✅ Nhập password: `password123`
4. ✅ Click "Sign in"
5. ✅ Đợi 1-2 giây
6. ✅ Trang sẽ tự động chuyển hướng

**Nếu không chuyển hướng:** Mở F12 Console xem lỗi gì.
