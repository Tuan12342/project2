# ✅ Hướng Dẫn Đăng Nhập

## 🔑 Tài Khoản & Mật Khẩu

**Mật khẩu cho TẤT CẢ tài khoản: `password123`**

### Các Tài Khoản Có Sẵn:

| Email | Mật Khẩu | Vai Trò | Tên |
|-------|----------|---------|-----|
| `admin@test.com` | `password123` | **ADMIN** | Admin User |
| `teacher1@test.com` | `password123` | **INSTRUCTOR** | Giáo Viên Nguyễn |
| `teacher2@test.com` | `password123` | **INSTRUCTOR** | Giáo Viên Trần |
| `student1@test.com` | `password123` | **STUDENT** | Nguyễn Văn A |
| `student2@test.com` | `password123` | **STUDENT** | Trần Thị B |

## 🚀 API Login Endpoint

**URL:** `POST http://localhost:5000/api/auth/signin`

**Note:** Endpoint là `/signin` chứ KHÔNG phải `/login`

### Request Body:
```json
{
  "email": "admin@test.com",
  "password": "password123"
}
```

### Response Success (200):
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 5,
    "name": "Admin User",
    "email": "admin@test.com",
    "role": "admin"
  }
}
```

### Response Error (401):
```json
{
  "error": "Invalid credentials"
}
```

## 🧪 Test Đăng Nhập

### Với PowerShell:
```powershell
# Đăng nhập Admin
$body = @{ 
    email = "admin@test.com"
    password = "password123" 
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/signin" `
    -Method POST `
    -Body $body `
    -ContentType "application/json"

$response
```

### Với curl:
```bash
curl -X POST http://localhost:5000/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"password123"}'
```

### Với Postman:
1. **Method:** POST
2. **URL:** `http://localhost:5000/api/auth/signin`
3. **Headers:**
   - `Content-Type: application/json`
4. **Body (raw JSON):**
   ```json
   {
     "email": "admin@test.com",
     "password": "password123"
   }
   ```

## 🔐 Sử Dụng Token

Sau khi đăng nhập thành công, sử dụng token để truy cập các API cần authentication:

### Header:
```
Authorization: Bearer <your_token_here>
```

### Example:
```powershell
$token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

Invoke-RestMethod -Uri "http://localhost:5000/api/auth/me" `
    -Method GET `
    -Headers @{ Authorization = "Bearer $token" }
```

## 📱 Frontend Login (Next.js)

Trong frontend, bạn có thể sử dụng:

```typescript
// services/auth.service.ts
async function login(email: string, password: string) {
  const response = await fetch('http://localhost:5000/api/auth/signin', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    throw new Error('Login failed');
  }

  const data = await response.json();
  // Lưu token vào localStorage hoặc cookie
  localStorage.setItem('token', data.token);
  return data;
}
```

## ⚠️ Lưu Ý Quan Trọng

1. **Endpoint đúng:** `/api/auth/signin` (không phải `/api/auth/login`)
2. **Mật khẩu:** Tất cả tài khoản đều dùng `password123`
3. **Token:** JWT token có thời hạn 7 ngày
4. **Role mapping:**
   - Database: `STUDENT`, `INSTRUCTOR`, `ADMIN`
   - API response: `student`, `teacher`, `admin`

## 🔧 Troubleshooting

### Lỗi: "Invalid credentials"
- ✅ Đã fix! Password hash đã được cập nhật đúng
- Kiểm tra email và password có đúng không
- Đảm bảo backend server đang chạy

### Lỗi: "Endpoint not found"
- Sử dụng `/api/auth/signin` chứ không phải `/api/auth/login`

### Lỗi: Backend không phản hồi
- Kiểm tra backend có đang chạy: `netstat -ano | findstr :5000`
- Restart backend: 
  ```bash
  cd E:\8\Project-IT4409-Group18\backend
  npm run dev
  ```

## 📚 API Endpoints Khác

Xem đầy đủ tại: [API_ENDPOINTS_DOCUMENTATION.md](API_ENDPOINTS_DOCUMENTATION.md)

- `POST /api/auth/signup` - Đăng ký tài khoản mới
- `GET /api/auth/me` - Lấy thông tin user hiện tại (cần token)
- `GET /api/courses` - Lấy danh sách khóa học
- `GET /api/users` - Lấy danh sách users (admin only)
