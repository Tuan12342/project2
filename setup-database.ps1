# Script tự động thiết lập database PostgreSQL cho Windows
# Chạy script này bằng PowerShell

Write-Host "=== PostgreSQL Database Setup Script ===" -ForegroundColor Cyan
Write-Host ""

# Kiểm tra PostgreSQL đã cài đặt chưa
$psqlPath = Get-Command psql -ErrorAction SilentlyContinue

if (-not $psqlPath) {
    Write-Host "❌ PostgreSQL chưa được cài đặt hoặc chưa được thêm vào PATH" -ForegroundColor Red
    Write-Host ""
    Write-Host "Vui lòng:" -ForegroundColor Yellow
    Write-Host "1. Cài đặt PostgreSQL từ: https://www.postgresql.org/download/windows/" -ForegroundColor Yellow
    Write-Host "2. Hoặc sử dụng Docker: docker run --name online-course-db -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:15" -ForegroundColor Yellow
    Write-Host ""
    exit 1
}

Write-Host "✅ PostgreSQL đã được cài đặt" -ForegroundColor Green
Write-Host ""

# Lấy thông tin kết nối
Write-Host "Nhập thông tin kết nối PostgreSQL:" -ForegroundColor Cyan
$dbHost = Read-Host "Host (mặc định: localhost)"
if ([string]::IsNullOrWhiteSpace($dbHost)) { $dbHost = "localhost" }

$dbPort = Read-Host "Port (mặc định: 5432)"
if ([string]::IsNullOrWhiteSpace($dbPort)) { $dbPort = "5432" }

$dbUser = Read-Host "Username (mặc định: postgres)"
if ([string]::IsNullOrWhiteSpace($dbUser)) { $dbUser = "postgres" }

$dbPassword = Read-Host "Password" -AsSecureString
$dbPasswordPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
    [Runtime.InteropServices.Marshal]::SecureStringToBSTR($dbPassword)
)

Write-Host ""
Write-Host "Đang kiểm tra kết nối..." -ForegroundColor Yellow

# Test connection
$env:PGPASSWORD = $dbPasswordPlain
$testResult = & psql -U $dbUser -h $dbHost -p $dbPort -c "SELECT version();" 2>&1

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Không thể kết nối với PostgreSQL" -ForegroundColor Red
    Write-Host $testResult -ForegroundColor Red
    exit 1
}

Write-Host "✅ Kết nối thành công!" -ForegroundColor Green
Write-Host ""

# Tạo database
Write-Host "Đang tạo database 'online_course'..." -ForegroundColor Yellow
$createDb = & psql -U $dbUser -h $dbHost -p $dbPort -c "DROP DATABASE IF EXISTS online_course; CREATE DATABASE online_course;" 2>&1

if ($LASTEXITCODE -ne 0) {
    Write-Host "⚠️  Lỗi khi tạo database (có thể database đã tồn tại)" -ForegroundColor Yellow
    Write-Host $createDb -ForegroundColor Yellow
} else {
    Write-Host "✅ Database đã được tạo" -ForegroundColor Green
}

Write-Host ""

# Chạy schema
Write-Host "Đang tạo tables và schema..." -ForegroundColor Yellow
$schemaPath = Join-Path $PSScriptRoot "database.sql"

if (Test-Path $schemaPath) {
    $schemaResult = & psql -U $dbUser -h $dbHost -p $dbPort -d online_course -f $schemaPath 2>&1
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Schema đã được tạo thành công" -ForegroundColor Green
    } else {
        Write-Host "❌ Lỗi khi tạo schema" -ForegroundColor Red
        Write-Host $schemaResult -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "❌ Không tìm thấy file database.sql" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Hỏi có muốn seed data không
$seedChoice = Read-Host "Bạn có muốn thêm dữ liệu mẫu không? (y/n)"

if ($seedChoice -eq "y" -or $seedChoice -eq "Y") {
    Write-Host "Đang thêm dữ liệu mẫu..." -ForegroundColor Yellow
    
    $seedPath = Join-Path $PSScriptRoot "seed_all.sql"
    if (Test-Path $seedPath) {
        $seedResult = & psql -U $dbUser -h $dbHost -p $dbPort -d online_course -f $seedPath 2>&1
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ Dữ liệu mẫu đã được thêm" -ForegroundColor Green
        } else {
            Write-Host "⚠️  Có lỗi khi thêm dữ liệu mẫu" -ForegroundColor Yellow
            Write-Host $seedResult -ForegroundColor Yellow
        }
    }
}

Write-Host ""

# Cập nhật .env file
Write-Host "Đang cập nhật file .env..." -ForegroundColor Yellow

$envPath = Join-Path $PSScriptRoot "backend\.env"
$envContent = Get-Content $envPath -Raw

$envContent = $envContent -replace "DB_HOST=.*", "DB_HOST=$dbHost"
$envContent = $envContent -replace "DB_PORT=.*", "DB_PORT=$dbPort"
$envContent = $envContent -replace "DB_USER=.*", "DB_USER=$dbUser"
$envContent = $envContent -replace "DB_PASSWORD=.*", "DB_PASSWORD=$dbPasswordPlain"
$envContent = $envContent -replace "DB_DATABASE=.*", "DB_DATABASE=online_course"

Set-Content -Path $envPath -Value $envContent

Write-Host "✅ File .env đã được cập nhật" -ForegroundColor Green
Write-Host ""

# Hiển thị tóm tắt
Write-Host "=== Thiết lập hoàn tất! ===" -ForegroundColor Green
Write-Host ""
Write-Host "Thông tin kết nối:" -ForegroundColor Cyan
Write-Host "  Host:     $dbHost" -ForegroundColor White
Write-Host "  Port:     $dbPort" -ForegroundColor White
Write-Host "  Database: online_course" -ForegroundColor White
Write-Host "  User:     $dbUser" -ForegroundColor White
Write-Host ""
Write-Host "Các bước tiếp theo:" -ForegroundColor Cyan
Write-Host "1. cd backend" -ForegroundColor White
Write-Host "2. npm install" -ForegroundColor White
Write-Host "3. npm run dev" -ForegroundColor White
Write-Host ""

# Cleanup
Remove-Variable -Name dbPasswordPlain -ErrorAction SilentlyContinue
$env:PGPASSWORD = $null
