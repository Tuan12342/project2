# Hướng Dẫn Thiết Lập PostgreSQL Database

## Bước 1: Cài Đặt PostgreSQL

### Windows:
1. Tải PostgreSQL từ: https://www.postgresql.org/download/windows/
2. Chạy file cài đặt và làm theo hướng dẫn
3. Ghi nhớ mật khẩu bạn đặt cho user `postgres`
4. Mặc định port là `5432`

### macOS:
```bash
# Sử dụng Homebrew
brew install postgresql@15
brew services start postgresql@15
```

### Linux (Ubuntu/Debian):
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### Sử dụng Docker (Khuyến nghị cho development):
```bash
# Pull PostgreSQL image
docker pull postgres:15

# Chạy PostgreSQL container
docker run --name online-course-db \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=online_course \
  -p 5432:5432 \
  -d postgres:15

# Kiểm tra container đang chạy
docker ps
```

## Bước 2: Kết Nối PostgreSQL

### Sử dụng psql (Command Line):
```bash
# Windows: Mở Command Prompt hoặc PowerShell
psql -U postgres -h localhost

# Linux/macOS
sudo -u postgres psql
```

### Sử dụng pgAdmin (GUI):
1. Mở pgAdmin (được cài cùng PostgreSQL trên Windows)
2. Kết nối với server localhost
3. Nhập mật khẩu postgres của bạn

### Sử dụng DBeaver/DataGrip (Khuyến nghị):
1. Tải DBeaver từ: https://dbeaver.io/download/
2. Tạo kết nối mới với PostgreSQL
3. Nhập thông tin:
   - Host: localhost
   - Port: 5432
   - Database: postgres
   - Username: postgres
   - Password: (mật khẩu bạn đã đặt)

## Bước 3: Tạo Database và Schema

### Cách 1: Sử dụng psql
```bash
# Kết nối với PostgreSQL
psql -U postgres -h localhost

# Trong psql, chạy file SQL
\i 'E:/8/Project-IT4409-Group18/database.sql'
```

### Cách 2: Sử dụng command line trực tiếp
```bash
# Windows PowerShell
psql -U postgres -h localhost -f "E:\8\Project-IT4409-Group18\database.sql"

# Linux/macOS
psql -U postgres -h localhost -f /path/to/database.sql
```

### Cách 3: Sử dụng GUI (pgAdmin/DBeaver)
1. Kết nối với server
2. Mở file `database.sql`
3. Chạy script

### Cách 4: Tự động tạo database
```bash
# Di chuyển vào thư mục gốc của project
cd E:\8\Project-IT4409-Group18

# Tạo database và schema
psql -U postgres -h localhost -f database.sql

# Seed dữ liệu mẫu (optional)
psql -U postgres -h localhost -d online_course -f seed_all.sql
```

## Bước 4: Cấu Hình Backend

### 4.1. Cập nhật file .env
File `.env` đã được tạo tự động trong thư mục `backend/`. Cập nhật các giá trị sau:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=<mật_khẩu_postgres_của_bạn>
DB_DATABASE=online_course

# JWT Secret - QUAN TRỌNG: Đổi trong production!
JWT_SECRET=dev_secret_key_change_in_production_123456789
```

### 4.2. Kiểm tra kết nối
```bash
cd backend
npm install
npm run dev
```

Bạn sẽ thấy thông báo:
```
✅ Database connected successfully!
📅 Database time: 2026-02-09T...
```

## Bước 5: Seed Dữ Liệu Mẫu (Optional)

### Seed tất cả dữ liệu:
```bash
psql -U postgres -h localhost -d online_course -f seed_all.sql
```

### Seed thêm courses và tags:
```bash
psql -U postgres -h localhost -d online_course -f seed_more_courses_and_tags.sql
```

### Thêm profile fields:
```bash
psql -U postgres -h localhost -d online_course -f add_profile_fields.sql
```

## Bước 6: Verify Database

### Kiểm tra database đã được tạo:
```sql
-- Kết nối với database
psql -U postgres -h localhost -d online_course

-- Liệt kê các bảng
\dt

-- Kiểm tra dữ liệu
SELECT * FROM users LIMIT 5;
SELECT * FROM courses LIMIT 5;
```

## Xử Lý Sự Cố Thường Gặp

### Lỗi: "password authentication failed"
```bash
# Đảm bảo mật khẩu trong .env khớp với mật khẩu PostgreSQL
# Reset mật khẩu nếu cần:
psql -U postgres
ALTER USER postgres PASSWORD 'new_password';
```

### Lỗi: "could not connect to server"
```bash
# Kiểm tra PostgreSQL có đang chạy không
# Windows:
services.msc  # Tìm "postgresql" trong danh sách

# Linux:
sudo systemctl status postgresql

# Docker:
docker ps
docker start online-course-db
```

### Lỗi: "database does not exist"
```bash
# Tạo database thủ công
psql -U postgres -h localhost
CREATE DATABASE online_course;
\c online_course
# Sau đó chạy file database.sql
```

### Lỗi: "port 5432 already in use"
```bash
# Tìm process đang dùng port 5432
# Windows:
netstat -ano | findstr :5432
taskkill /PID <PID> /F

# Linux/macOS:
lsof -i :5432
kill -9 <PID>
```

## Các Công Cụ Hữu Ích

### 1. pgAdmin
- GUI mạnh mẽ cho PostgreSQL
- Tự động cài với PostgreSQL trên Windows
- https://www.pgadmin.org/

### 2. DBeaver
- Universal database tool
- Hỗ trợ nhiều database
- https://dbeaver.io/

### 3. DataGrip (JetBrains)
- IDE chuyên nghiệp cho database
- Có phí nhưng mạnh mẽ
- https://www.jetbrains.com/datagrip/

### 4. TablePlus
- GUI đẹp và hiện đại
- Hỗ trợ nhiều database
- https://tableplus.com/

## Docker Compose (Recommended)

Tạo file `docker-compose.yml` trong thư mục gốc:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    container_name: online-course-db
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: online_course
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./database.sql:/docker-entrypoint-initdb.d/01-schema.sql
      - ./seed_all.sql:/docker-entrypoint-initdb.d/02-seed.sql
    restart: unless-stopped

volumes:
  postgres_data:
```

Chạy:
```bash
docker-compose up -d
```

## Backup và Restore

### Backup database:
```bash
pg_dump -U postgres -h localhost -d online_course > backup.sql
```

### Restore database:
```bash
psql -U postgres -h localhost -d online_course < backup.sql
```

## Tài Nguyên Tham Khảo

- PostgreSQL Documentation: https://www.postgresql.org/docs/
- PostgreSQL Tutorial: https://www.postgresqltutorial.com/
- Node.js + PostgreSQL: https://node-postgres.com/
