# Quick Start Guide - PostgreSQL Setup

## Cách 1: Sử Dụng Docker (Khuyến Nghị - Nhanh Nhất) 🐳

### Bước 1: Cài Docker
- Windows/Mac: Tải Docker Desktop từ https://www.docker.com/products/docker-desktop
- Linux: `sudo apt install docker.io docker-compose`

### Bước 2: Chạy Docker Compose
```bash
# Trong thư mục gốc của project
docker-compose up -d

# Kiểm tra containers đang chạy
docker ps
```

### Bước 3: Xem Database
- Mở trình duyệt: http://localhost:5050
- Login: admin@admin.com / admin
- Kết nối PostgreSQL:
  - Host: postgres (hoặc localhost)
  - Port: 5432
  - Username: postgres
  - Password: postgres
  - Database: online_course

### Bước 4: Chạy Backend
```bash
cd backend
npm install
npm run dev
```

**Xong! Database và pgAdmin đã sẵn sàng!** ✅

---

## Cách 2: Sử Dụng Script Tự Động ⚡

### Windows (PowerShell):
```powershell
# Chạy với quyền administrator
.\setup-database.ps1
```

### Linux/macOS:
```bash
# Cấp quyền thực thi
chmod +x setup-database.sh

# Chạy script
./setup-database.sh
```

Script sẽ tự động:
- ✅ Kiểm tra PostgreSQL
- ✅ Tạo database
- ✅ Chạy schema
- ✅ Thêm dữ liệu mẫu
- ✅ Cấu hình .env

---

## Cách 3: Thủ Công (Dành Cho Người Dùng Nâng Cao) 🛠️

### Bước 1: Cài PostgreSQL
- Windows: https://www.postgresql.org/download/windows/
- Mac: `brew install postgresql@15`
- Linux: `sudo apt install postgresql`

### Bước 2: Tạo Database
```bash
# Kết nối PostgreSQL
psql -U postgres -h localhost

# Chạy các lệnh SQL
DROP DATABASE IF EXISTS online_course;
CREATE DATABASE online_course;
\c online_course

# Thoát
\q
```

### Bước 3: Import Schema
```bash
psql -U postgres -h localhost -d online_course -f database.sql
```

### Bước 4: Seed Data (Optional)
```bash
psql -U postgres -h localhost -d online_course -f seed_all.sql
```

### Bước 5: Cấu Hình Backend
Chỉnh sửa `backend/.env`:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_DATABASE=online_course
```

### Bước 6: Chạy Backend
```bash
cd backend
npm install
npm run dev
```

---

## Test Kết Nối

Sau khi setup, bạn sẽ thấy:
```
🔄 Attempting to connect to database...
   Host: localhost
   Port: 5432
   Database: online_course
   User: postgres
✅ Database connected successfully!
📅 Database time: 2026-02-09T...
```

---

## Commands Hữu Ích

### Docker
```bash
# Khởi động containers
docker-compose up -d

# Dừng containers
docker-compose down

# Xem logs
docker-compose logs -f postgres

# Restart
docker-compose restart

# Xóa tất cả (bao gồm data)
docker-compose down -v
```

### PostgreSQL
```bash
# Kết nối database
psql -U postgres -h localhost -d online_course

# Backup database
pg_dump -U postgres -h localhost -d online_course > backup.sql

# Restore database
psql -U postgres -h localhost -d online_course < backup.sql

# Liệt kê tables
psql -U postgres -h localhost -d online_course -c "\dt"
```

---

## Xử Lý Sự Cố

### Port 5432 đã được sử dụng
```bash
# Windows
netstat -ano | findstr :5432
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :5432
kill -9 <PID>
```

### Quên mật khẩu PostgreSQL
```bash
# Reset mật khẩu
psql -U postgres
ALTER USER postgres PASSWORD 'new_password';
```

### Database không tồn tại
```bash
# Tạo lại database
psql -U postgres -h localhost -c "CREATE DATABASE online_course;"
psql -U postgres -h localhost -d online_course -f database.sql
```

---

## Công Cụ GUI Khuyến Nghị

1. **pgAdmin** (Free) - Đi kèm với PostgreSQL
2. **DBeaver** (Free) - https://dbeaver.io/
3. **TablePlus** (Free/Paid) - https://tableplus.com/
4. **DataGrip** (Paid) - https://www.jetbrains.com/datagrip/

---

## Hỗ Trợ

Xem hướng dẫn chi tiết: [DATABASE_SETUP.md](DATABASE_SETUP.md)
