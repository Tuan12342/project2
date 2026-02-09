#!/bin/bash
# Script tự động thiết lập database PostgreSQL cho Linux/macOS

echo "=== PostgreSQL Database Setup Script ==="
echo ""

# Màu sắc
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Kiểm tra PostgreSQL đã cài đặt chưa
if ! command -v psql &> /dev/null; then
    echo -e "${RED}❌ PostgreSQL chưa được cài đặt hoặc chưa được thêm vào PATH${NC}"
    echo ""
    echo -e "${YELLOW}Vui lòng cài đặt PostgreSQL:${NC}"
    echo -e "${YELLOW}  Ubuntu/Debian: sudo apt install postgresql postgresql-contrib${NC}"
    echo -e "${YELLOW}  macOS: brew install postgresql@15${NC}"
    echo -e "${YELLOW}  Hoặc sử dụng Docker: docker run --name online-course-db -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:15${NC}"
    echo ""
    exit 1
fi

echo -e "${GREEN}✅ PostgreSQL đã được cài đặt${NC}"
echo ""

# Lấy thông tin kết nối
echo -e "${CYAN}Nhập thông tin kết nối PostgreSQL:${NC}"

read -p "Host (mặc định: localhost): " dbHost
dbHost=${dbHost:-localhost}

read -p "Port (mặc định: 5432): " dbPort
dbPort=${dbPort:-5432}

read -p "Username (mặc định: postgres): " dbUser
dbUser=${dbUser:-postgres}

read -s -p "Password: " dbPassword
echo ""
echo ""

echo -e "${YELLOW}Đang kiểm tra kết nối...${NC}"

# Test connection
export PGPASSWORD=$dbPassword
if psql -U $dbUser -h $dbHost -p $dbPort -c "SELECT version();" > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Kết nối thành công!${NC}"
else
    echo -e "${RED}❌ Không thể kết nối với PostgreSQL${NC}"
    exit 1
fi

echo ""

# Tạo database
echo -e "${YELLOW}Đang tạo database 'online_course'...${NC}"
psql -U $dbUser -h $dbHost -p $dbPort -c "DROP DATABASE IF EXISTS online_course; CREATE DATABASE online_course;" > /dev/null 2>&1

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Database đã được tạo${NC}"
else
    echo -e "${YELLOW}⚠️  Lỗi khi tạo database (có thể database đã tồn tại)${NC}"
fi

echo ""

# Chạy schema
echo -e "${YELLOW}Đang tạo tables và schema...${NC}"
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

if [ -f "$SCRIPT_DIR/database.sql" ]; then
    if psql -U $dbUser -h $dbHost -p $dbPort -d online_course -f "$SCRIPT_DIR/database.sql" > /dev/null 2>&1; then
        echo -e "${GREEN}✅ Schema đã được tạo thành công${NC}"
    else
        echo -e "${RED}❌ Lỗi khi tạo schema${NC}"
        exit 1
    fi
else
    echo -e "${RED}❌ Không tìm thấy file database.sql${NC}"
    exit 1
fi

echo ""

# Hỏi có muốn seed data không
read -p "Bạn có muốn thêm dữ liệu mẫu không? (y/n): " seedChoice

if [ "$seedChoice" = "y" ] || [ "$seedChoice" = "Y" ]; then
    echo -e "${YELLOW}Đang thêm dữ liệu mẫu...${NC}"
    
    if [ -f "$SCRIPT_DIR/seed_all.sql" ]; then
        if psql -U $dbUser -h $dbHost -p $dbPort -d online_course -f "$SCRIPT_DIR/seed_all.sql" > /dev/null 2>&1; then
            echo -e "${GREEN}✅ Dữ liệu mẫu đã được thêm${NC}"
        else
            echo -e "${YELLOW}⚠️  Có lỗi khi thêm dữ liệu mẫu${NC}"
        fi
    fi
fi

echo ""

# Cập nhật .env file
echo -e "${YELLOW}Đang cập nhật file .env...${NC}"

envPath="$SCRIPT_DIR/backend/.env"
if [ -f "$envPath" ]; then
    sed -i.bak "s/^DB_HOST=.*/DB_HOST=$dbHost/" "$envPath"
    sed -i.bak "s/^DB_PORT=.*/DB_PORT=$dbPort/" "$envPath"
    sed -i.bak "s/^DB_USER=.*/DB_USER=$dbUser/" "$envPath"
    sed -i.bak "s/^DB_PASSWORD=.*/DB_PASSWORD=$dbPassword/" "$envPath"
    sed -i.bak "s/^DB_DATABASE=.*/DB_DATABASE=online_course/" "$envPath"
    rm -f "$envPath.bak"
    
    echo -e "${GREEN}✅ File .env đã được cập nhật${NC}"
else
    echo -e "${YELLOW}⚠️  Không tìm thấy file .env${NC}"
fi

echo ""

# Hiển thị tóm tắt
echo -e "${GREEN}=== Thiết lập hoàn tất! ===${NC}"
echo ""
echo -e "${CYAN}Thông tin kết nối:${NC}"
echo "  Host:     $dbHost"
echo "  Port:     $dbPort"
echo "  Database: online_course"
echo "  User:     $dbUser"
echo ""
echo -e "${CYAN}Các bước tiếp theo:${NC}"
echo "1. cd backend"
echo "2. npm install"
echo "3. npm run dev"
echo ""

# Cleanup
unset PGPASSWORD
