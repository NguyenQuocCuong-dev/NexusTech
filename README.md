# NEXUS TECH — Hệ thống Thương mại Điện tử Thiết bị Công nghệ

Dự án full-stack gồm **Back-end (Spring Boot + PostgreSQL + Redis + Flyway + JWT)** và **Front-end (React + TypeScript + Vite + Bootstrap 5)**, kết nối hoàn toàn qua **RESTful API** với dữ liệu thật từ PostgreSQL.

---

## 1. Công nghệ sử dụng

| Phần                 | Công nghệ                                                                                                          |
| -------------------- | ------------------------------------------------------------------------------------------------------------------ |
| **Back-end**         | Java 21, Spring Boot 4.2, Spring Security (JWT stateless), Spring Data JPA, Flyway, Springdoc OpenAPI (Swagger UI) |
| **Database & Cache** | PostgreSQL 16 (`5432`), Redis 7 (`6379`) chạy qua Docker Compose                                                   |
| **Front-end**        | React 19, TypeScript 5, Vite 6, React Router 7, Axios, Bootstrap 5                                                 |

---

## 2. Cấu trúc thư mục

```text
NexusTech/
├── back-end/                      # Spring Boot REST API (cổng 8080)
│   ├── compose.yaml               # Docker Compose cho PostgreSQL & Redis
│   ├── pom.xml
│   └── src/main/
│       ├── java/NexusTech/
│       │   ├── auth/              # Đăng ký, đăng nhập, hồ sơ, đổi mật khẩu
│       │   ├── product/           # Quản lý sản phẩm & upload ảnh
│       │   ├── order/             # Đặt hàng, lịch sử, cập nhật trạng thái
│       │   ├── voucher/           # Mã giảm giá (public & admin CRUD)
│       │   ├── address/           # Sổ địa chỉ nhận hàng theo user
│       │   ├── user/              # Entity User & thống kê khách hàng cho Admin
│       │   ├── security/          # JWT service, filter & entry point
│       │   ├── config/            # Security, CORS, Static Uploads, Admin Seeder
│       │   └── common/            # ApiResponse & GlobalExceptionHandler
│       └── resources/
│           ├── application.yml
│           └── db/migration/      # Flyway SQL migrations (V1 -> V7)
└── front-end/                     # React + Vite SPA (cổng 5173)
    ├── vite.config.ts             # Proxy /api và /uploads -> http://localhost:8080
    ├── package.json
    └── src/
        ├── services/api.ts        # Axios client + JWT interceptor
        ├── context/AppContext.tsx # Trạng thái giỏ hàng, user, đơn hàng, voucher, hạng thành viên
        ├── pages/                 # Home, Products, ProductDetail, Cart, Checkout, Account, Login, Admin
        └── components/            # Header, Footer, AccountSidebar, Modal, Toast
```

---

## 3. Yêu cầu môi trường

- **Docker Desktop** (để chạy PostgreSQL 16 & Redis 7)
- **JDK 21** (Maven Wrapper `mvnw` / `mvnw.cmd` đã có sẵn trong `back-end/`)
- **Node.js 18+** (kèm `npm`)

---

## 4. Hướng dẫn cài đặt & chạy dự án

### Bước 1: Khởi động PostgreSQL & Redis

1. Mở ứng dụng **Docker Desktop** và đợi trạng thái **Engine running**.
2. Chạy lệnh trong terminal:
   ```powershell
   cd back-end
   docker compose up -d
   ```
   Kiểm tra container đã lên bằng `docker compose ps` (thấy `postgres` cổng `5432` và `redis` cổng `6379` ở trạng thái `Up`).

### Bước 2: Chạy Back-end (Spring Boot — cổng `8080`)

Mở **Terminal 1**:

```powershell
cd back-end
.\mvnw.cmd spring-boot:run
```

_(Trên macOS/Linux dùng `./mvnw spring-boot:run`.)_

Khi khởi động lần đầu, **Flyway** sẽ tự động tạo toàn bộ bảng và seed dữ liệu mẫu (`V1` → `V7`, gồm 50 sản phẩm và 4 mã voucher), đồng thời `AdminAccountSeeder` sẽ tự tạo tài khoản Admin mặc định.

### Bước 3: Chạy Front-end (React + Vite — cổng `5173`)

Mở **Terminal 2**:

```powershell
cd front-end
npm.cmd install
npm.cmd run dev
```

_(Trên Windows PowerShell nên dùng `npm.cmd` để tránh lỗi ExecutionPolicy; trên macOS/Linux dùng `npm`.)_

---

## 5. Đường dẫn truy cập & Tài khoản mặc định

### Các đường dẫn chính

- **Trang chủ**: http://localhost:5173/
- **Danh mục & Bộ lọc sản phẩm**: http://localhost:5173/products
- **Đăng nhập / Đăng ký**: http://localhost:5173/login
- **Giỏ hàng**: http://localhost:5173/cart
- **Tài khoản & Lịch sử đơn hàng**: http://localhost:5173/account
- **Trang Quản trị (Admin)**: http://localhost:5173/admin
- **Swagger UI (Tài liệu REST API)**: http://localhost:8080/swagger-ui/index.html
- **Health Check API**: http://localhost:8080/api/v1/health

### Tài khoản Quản trị viên (Admin) mặc định

- **Email**: `admin@nexustech.vn`
- **Mật khẩu**: `admin123`
- **Quyền**: `ADMIN` (`ROLE_ADMIN`)

> Bạn có thể thay đổi thông tin này qua biến môi trường `ADMIN_EMAIL`, `ADMIN_PASSWORD` và khóa ký token qua `JWT_SECRET` (xem `back-end/src/main/resources/application.yml`).

---

## 6. Danh sách RESTful API chính

| Nhóm          | Endpoint                                                                                                                                                                                                                                                                            | Quyền        | Mô tả                                                                                         |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | --------------------------------------------------------------------------------------------- |
| **Health**    | `GET /api/v1/health`                                                                                                                                                                                                                                                                | Public       | Kiểm tra trạng thái Back-end                                                                  |
| **Auth**      | `POST /api/v1/auth/register`<br>`POST /api/v1/auth/login`<br>`GET /api/v1/auth/me`<br>`PATCH /api/v1/auth/profile`<br>`PATCH /api/v1/auth/password`                                                                                                                                 | Public / JWT | Đăng ký (Email/SĐT), đăng nhập JWT, xem & sửa hồ sơ, đổi mật khẩu                             |
| **Products**  | `GET /api/v1/products`<br>`GET /api/v1/products/{idOrSlug}`                                                                                                                                                                                                                         | Public       | Lọc (`q`, `category`, `brand`, `sort`, `featured`), chi tiết sản phẩm                         |
| **Orders**    | `POST /api/v1/orders`<br>`GET /api/v1/orders`<br>`PATCH /api/v1/orders/{code}/cancel`                                                                                                                                                                                               | JWT          | Đặt hàng (tự trừ tồn kho), lịch sử đơn của user, hủy đơn                                      |
| **Vouchers**  | `GET /api/v1/vouchers`                                                                                                                                                                                                                                                              | Public       | Lấy danh sách mã giảm giá đang hoạt động                                                      |
| **Addresses** | `GET / POST / DELETE /api/v1/addresses`<br>`PATCH /api/v1/addresses/{id}/default`                                                                                                                                                                                                   | JWT          | Quản lý sổ địa chỉ nhận hàng của user                                                         |
| **Admin**     | `POST / PUT / DELETE /api/v1/admin/products`<br>`POST /api/v1/admin/uploads`<br>`GET /api/v1/admin/orders`<br>`PATCH /api/v1/admin/orders/{code}/status`<br>`GET /api/v1/admin/users`<br>`GET / POST / DELETE /api/v1/admin/vouchers`<br>`PATCH /api/v1/admin/vouchers/{id}/toggle` | `ROLE_ADMIN` | Quản trị sản phẩm, tải ảnh lên `/uploads/**`, quản lý đơn hàng, thống kê khách hàng & voucher |

---

## 7. Danh sách Flyway Migrations

- `V1__create_users_table.sql`: Tạo bảng `users`
- `V2__create_products_table.sql`: Tạo bảng `products` và seed 12 sản phẩm ban đầu
- `V3__seed_more_products.sql`: Bổ sung 10 sản phẩm mới
- `V4__seed_more_products_per_group.sql`: Bổ sung sản phẩm đủ `≥ 5` cho mỗi danh mục & bộ lọc GPU/CPU (tổng 50 sản phẩm)
- `V5__create_orders_table.sql`: Tạo bảng `orders` và `order_items`
- `V6__create_vouchers_and_addresses_tables.sql`: Tạo bảng `vouchers` và `user_addresses`
- `V7__update_product_studio_images.sql`: Cập nhật ảnh studio sản phẩm chuẩn cho database

---

## 8. Tắt dự án & Xử lý lỗi thường gặp

- **Tắt server**: Nhấn `Ctrl + C` ở 2 terminal (Back-end & Front-end), sau đó chạy `docker compose stop` trong `back-end/` nếu muốn tắt PostgreSQL & Redis.
- **Lỗi `docker compose` không kết nối được**: Kiểm tra **Docker Desktop** đã mở và ở trạng thái `Engine running` chưa.
- **Lỗi `npm.ps1 cannot be loaded` trên Windows PowerShell**: Dùng `npm.cmd install` và `npm.cmd run dev` thay cho `npm`.
- **Lỗi cổng `8080` đã được sử dụng**: Tắt tiến trình Java cũ đang chạy ở cổng `8080` trước khi chạy lại `.\mvnw.cmd spring-boot:run`.
