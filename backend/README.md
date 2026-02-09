# Backend API - Online Course Platform

## Yêu Cầu Hệ Thống

- Node.js 18+ 
- PostgreSQL 15+
- npm hoặc yarn

## Cài Đặt Nhanh

### 1. Cài đặt dependencies
```bash
npm install
```

### 2. Cấu hình database
Xem hướng dẫn chi tiết trong [DATABASE_SETUP.md](../DATABASE_SETUP.md) hoặc [QUICK_START_DATABASE.md](../QUICK_START_DATABASE.md)

**Cách nhanh nhất (Docker):**
```bash
# Trong thư mục gốc
cd ..
docker-compose up -d
cd backend
```

### 3. Cấu hình môi trường
File `.env` đã được tạo tự động. Kiểm tra và cập nhật thông tin database:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_DATABASE=online_course
```

### 4. Chạy ứng dụng

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

Server sẽ chạy tại: http://localhost:5000

## Scripts

- `npm start` - Chạy server production
- `npm run dev` - Chạy server development với nodemon
- `npm run ngrok:start` - Khởi động ngrok cho webhook testing
- `npm run ngrok:update` - Cập nhật ngrok URL

## API Documentation

Xem chi tiết API endpoints tại: [API_ENDPOINTS_DOCUMENTATION.md](../API_ENDPOINTS_DOCUMENTATION.md)

## Cấu Trúc Thư Mục

```
backend/
├── src/
│   ├── config/          # Cấu hình database, payment, etc.
│   ├── controllers/     # Business logic
│   ├── middlewares/     # Auth, error handling, etc.
│   ├── models/          # Database models
│   ├── repositories/    # Data access layer
│   ├── routes/          # API routes
│   ├── services/        # Business services
│   ├── sockets/         # WebSocket handlers
│   └── utils/           # Helper functions
├── scripts/             # Utility scripts
├── app.js              # Express app setup
└── server.js           # Server entry point
```

## Biến Môi Trường

### Database (Bắt buộc)
- `DB_HOST` - PostgreSQL host (default: localhost)
- `DB_PORT` - PostgreSQL port (default: 5432)
- `DB_USER` - Database user
- `DB_PASSWORD` - Database password
- `DB_DATABASE` - Database name

### Server
- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment (development/production)

### Authentication
- `JWT_SECRET` - JWT secret key

### CORS
- `FRONTEND_URL` - Frontend URL for CORS

### Payment (Optional)
- `SEPAY_API_KEY` - SePay API key
- `SEPAY_BASE_URL` - SePay API base URL
- `SEPAY_ACCOUNT_NUMBER` - Bank account number
- `SEPAY_ACCOUNT_NAME` - Bank account name
- `SEPAY_BANK_CODE` - Bank code

### Webhook (Optional)
- `NGROK_AUTH_TOKEN` - Ngrok auth token
- `WEBHOOK_SECRET` - Webhook secret key

## Kiểm Tra Kết Nối Database

Khi khởi động server, bạn sẽ thấy:

```
🔄 Attempting to connect to database...
   Host: localhost
   Port: 5432
   Database: online_course
   User: postgres
✅ Database connected successfully!
📅 Database time: 2026-02-09T...
```

Nếu có lỗi, kiểm tra:
1. PostgreSQL đã được khởi động chưa
2. Thông tin trong `.env` có đúng không
3. Database `online_course` đã được tạo chưa

## Payment Gateway Setup

Xem hướng dẫn cấu hình SePay:
- [SEPAY_SETUP_SUMMARY.md](SEPAY_SETUP_SUMMARY.md)
- [SEPAY_PAYMENT_FEATURE.md](SEPAY_PAYMENT_FEATURE.md)
- [SEPAY_WEBHOOK_SETUP.md](SEPAY_WEBHOOK_SETUP.md)

## Ngrok Setup

Để test webhook trong môi trường development:
- [NGROK_SETUP.md](NGROK_SETUP.md)
- [QUICK_START_NGROK.md](QUICK_START_NGROK.md)

## Xử Lý Sự Cố

### Port đã được sử dụng
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :5000
kill -9 <PID>
```

### Database connection failed
```bash
# Kiểm tra PostgreSQL đang chạy
# Windows: services.msc -> tìm postgresql
# Linux: sudo systemctl status postgresql
# Docker: docker ps

# Test kết nối
psql -U postgres -h localhost -d online_course
```

### Missing environment variables
Đảm bảo file `.env` tồn tại trong thư mục `backend/` và chứa tất cả biến cần thiết.

## Testing

### Test API với curl
```bash
# Health check
curl http://localhost:5000/health

# Test authentication
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password"}'
```

### Test với Postman
Import các endpoint từ [API_ENDPOINTS_DOCUMENTATION.md](../API_ENDPOINTS_DOCUMENTATION.md)

## Deployment

### Docker
```bash
# Build image
docker build -t online-course-backend .

# Run container
docker run -p 5000:5000 \
  -e DB_HOST=host.docker.internal \
  -e DB_PASSWORD=your_password \
  online-course-backend
```

### Using docker-compose
```bash
# Trong thư mục gốc
docker-compose up -d
```

## Production Checklist

- [ ] Đổi `JWT_SECRET` thành giá trị secure random
- [ ] Set `NODE_ENV=production`
- [ ] Cấu hình CORS với domain thực tế
- [ ] Set up SSL/TLS
- [ ] Cấu hình logging
- [ ] Set up monitoring
- [ ] Backup database định kỳ
- [ ] Set up rate limiting
- [ ] Review security headers

## Support

Để được hỗ trợ, xem:
- [README.md](../README.md) - Project overview
- [DATABASE_SETUP.md](../DATABASE_SETUP.md) - Database setup guide
- [API_ENDPOINTS_DOCUMENTATION.md](../API_ENDPOINTS_DOCUMENTATION.md) - API documentation
