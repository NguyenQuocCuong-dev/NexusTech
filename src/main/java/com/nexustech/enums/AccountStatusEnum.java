package com.nexustech.enums;

public enum AccountStatusEnum {
    PENDING_VERIFICATION, // Vừa đăng ký, chờ xác thực email/OTP (customer tự đăng ký)
    ACTIVE, // Hoạt động bình thường
    LOCKED, // Tự động khóa do đăng nhập sai nhiều lần liên tiếp
    DISABLED, // Bị admin chủ động khóa (ACCOUNT_DISABLE)
    SUSPENDED, // Tạm ngưng có thời hạn (ví dụ vi phạm chính sách, sẽ tự mở lại)
    DELETED // Đánh dấu xóa mềm (soft delete), không xóa hẳn record để giữ lịch sử đơn hàng/audit log
}
