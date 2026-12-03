INSERT INTO permissions (permission_key, domain, description, is_deprecated, created_at)
VALUES
    -- Tài khoản và người dùng
    ('ACCOUNT_VIEW', 'ACCOUNT', 'Xem tài khoản nội bộ trong phạm vi.', FALSE, CURRENT_TIMESTAMP),
    ('ACCOUNT_CREATE', 'ACCOUNT', 'Tạo tài khoản nội bộ; đăng ký Customer công khai là luồng riêng.', FALSE, CURRENT_TIMESTAMP),
    ('ACCOUNT_UPDATE', 'ACCOUNT', 'Cập nhật thông tin tài khoản, không vượt quy tắc bảo vệ Admin cuối cùng.', FALSE, CURRENT_TIMESTAMP),
    ('ACCOUNT_DISABLE', 'ACCOUNT', 'Khóa tài khoản nội bộ.', FALSE, CURRENT_TIMESTAMP),
    ('ACCOUNT_ENABLE', 'ACCOUNT', 'Mở khóa tài khoản nội bộ.', FALSE, CURRENT_TIMESTAMP),
    ('CUSTOMER_PROFILE_VIEW_OWN', 'ACCOUNT', 'Xem hồ sơ của chính mình; bắt buộc kiểm tra chủ sở hữu.', FALSE, CURRENT_TIMESTAMP),
    ('CUSTOMER_PROFILE_UPDATE_OWN', 'ACCOUNT', 'Sửa hồ sơ của chính mình.', FALSE, CURRENT_TIMESTAMP),
    ('CUSTOMER_ORDER_VIEW_OWN', 'ACCOUNT', 'Xem đơn hàng của chính mình.', FALSE, CURRENT_TIMESTAMP),

    -- Nhóm, vai trò và phân quyền
    ('ROLE_VIEW', 'ROLE', 'Xem nhóm và cấu hình quyền.', FALSE, CURRENT_TIMESTAMP),
    ('ROLE_CREATE', 'ROLE', 'Tạo nhóm tài khoản.', FALSE, CURRENT_TIMESTAMP),
    ('ROLE_UPDATE', 'ROLE', 'Sửa tên, mô tả hoặc trạng thái nhóm.', FALSE, CURRENT_TIMESTAMP),
    ('ROLE_DELETE', 'ROLE', 'Xóa nhóm không còn sử dụng; không xóa nhóm hệ thống được bảo vệ.', FALSE, CURRENT_TIMESTAMP),
    ('ROLE_MEMBER_ASSIGN', 'ROLE', 'Thêm hoặc gỡ tài khoản khỏi nhóm.', FALSE, CURRENT_TIMESTAMP),
    ('ROLE_PERMISSION_ASSIGN', 'ROLE', 'Gán/thu hồi quyền đã định nghĩa trong code; không được cấp quyền mà người thao tác không sở hữu.', FALSE, CURRENT_TIMESTAMP),

    -- Sản phẩm, danh mục và giá
    ('PRODUCT_VIEW', 'PRODUCT', 'Xem sản phẩm và thông tin được phép hiển thị.', FALSE, CURRENT_TIMESTAMP),
    ('PRODUCT_CREATE', 'PRODUCT', 'Tạo sản phẩm.', FALSE, CURRENT_TIMESTAMP),
    ('PRODUCT_UPDATE', 'PRODUCT', 'Sửa thuộc tính, mô tả, hình ảnh hoặc trạng thái.', FALSE, CURRENT_TIMESTAMP),
    ('PRODUCT_DELETE', 'PRODUCT', 'Xóa mềm/ngừng kinh doanh theo chính sách lưu lịch sử.', FALSE, CURRENT_TIMESTAMP),
    ('CATEGORY_MANAGE', 'PRODUCT', 'Tạo, sửa, sắp xếp hoặc ngừng danh mục.', FALSE, CURRENT_TIMESTAMP),
    ('PRICE_VIEW', 'PRODUCT', 'Xem giá vốn/giá nội bộ; giá bán công khai không cần quyền nội bộ.', FALSE, CURRENT_TIMESTAMP),
    ('PRICE_UPDATE', 'PRODUCT', 'Tạo/sửa đề xuất thay đổi giá.', FALSE, CURRENT_TIMESTAMP),
    ('PRICE_APPROVE', 'PRODUCT', 'Phê duyệt thay đổi giá; tách khỏi quyền tạo/sửa đề xuất.', FALSE, CURRENT_TIMESTAMP),

    -- Kho, kiểm kê và nhận hàng
    ('INVENTORY_VIEW', 'INVENTORY', 'Xem tồn theo kho/cửa hàng được phân công.', FALSE, CURRENT_TIMESTAMP),
    ('INVENTORY_ADJUST', 'INVENTORY', 'Điều chỉnh tồn kèm lý do và audit log.', FALSE, CURRENT_TIMESTAMP),
    ('INVENTORY_TRANSFER_CREATE', 'INVENTORY', 'Tạo yêu cầu điều chuyển kho.', FALSE, CURRENT_TIMESTAMP),
    ('INVENTORY_TRANSFER_APPROVE', 'INVENTORY', 'Duyệt điều chuyển; người tạo không tự duyệt.', FALSE, CURRENT_TIMESTAMP),
    ('STOCKTAKE_CREATE', 'INVENTORY', 'Mở đợt kiểm kê và ghi số đếm.', FALSE, CURRENT_TIMESTAMP),
    ('STOCKTAKE_RECONCILE', 'INVENTORY', 'Xác nhận chênh lệch kiểm kê.', FALSE, CURRENT_TIMESTAMP),
    ('GOODS_RECEIPT_VIEW', 'INVENTORY', 'Xem phiếu nhận hàng.', FALSE, CURRENT_TIMESTAMP),
    ('GOODS_RECEIPT_CREATE', 'INVENTORY', 'Lập phiếu theo hàng thực nhận.', FALSE, CURRENT_TIMESTAMP),
    ('GOODS_RECEIPT_CONFIRM', 'INVENTORY', 'Xác nhận nhận hàng và ghi tăng tồn theo thực nhận.', FALSE, CURRENT_TIMESTAMP),

    -- Nhà cung cấp và đơn mua hàng
    ('SUPPLIER_VIEW', 'PROCUREMENT', 'Xem nhà cung cấp.', FALSE, CURRENT_TIMESTAMP),
    ('SUPPLIER_CREATE', 'PROCUREMENT', 'Tạo hồ sơ nhà cung cấp.', FALSE, CURRENT_TIMESTAMP),
    ('SUPPLIER_UPDATE', 'PROCUREMENT', 'Cập nhật hồ sơ nhà cung cấp.', FALSE, CURRENT_TIMESTAMP),
    ('PURCHASE_ORDER_VIEW', 'PROCUREMENT', 'Xem đơn mua hàng theo phạm vi.', FALSE, CURRENT_TIMESTAMP),
    ('PURCHASE_ORDER_CREATE', 'PROCUREMENT', 'Tạo đơn mua hàng ở trạng thái nháp.', FALSE, CURRENT_TIMESTAMP),
    ('PURCHASE_ORDER_UPDATE', 'PROCUREMENT', 'Sửa đơn nháp hoặc đơn bị trả về.', FALSE, CURRENT_TIMESTAMP),
    ('PURCHASE_ORDER_SUBMIT', 'PROCUREMENT', 'Gửi đơn để chờ duyệt.', FALSE, CURRENT_TIMESTAMP),
    ('PURCHASE_ORDER_APPROVE', 'PROCUREMENT', 'Duyệt đơn đã gửi; người tạo/gửi không được tự duyệt.', FALSE, CURRENT_TIMESTAMP),
    ('PURCHASE_ORDER_REJECT', 'PROCUREMENT', 'Từ chối và ghi lý do.', FALSE, CURRENT_TIMESTAMP),

    -- Đơn hàng online và tại cửa hàng
    ('ORDER_VIEW', 'ORDER', 'Xem đơn hàng nội bộ theo phạm vi.', FALSE, CURRENT_TIMESTAMP),
    ('ORDER_CREATE_ONLINE', 'ORDER', 'Tạo đơn online gắn với khách đã xác thực.', FALSE, CURRENT_TIMESTAMP),
    ('ORDER_CREATE_IN_STORE', 'ORDER', 'Tạo đơn bán tại cửa hàng.', FALSE, CURRENT_TIMESTAMP),
    ('ORDER_UPDATE', 'ORDER', 'Sửa thông tin khi trạng thái đơn cho phép.', FALSE, CURRENT_TIMESTAMP),
    ('ORDER_CANCEL', 'ORDER', 'Hủy đơn theo điều kiện, lưu lý do và kiểm tra chủ sở hữu/phạm vi.', FALSE, CURRENT_TIMESTAMP),
    ('ORDER_CONFIRM', 'ORDER', 'Xác nhận đơn hợp lệ.', FALSE, CURRENT_TIMESTAMP),
    ('ORDER_FULFILL', 'ORDER', 'Soạn, đóng gói, bàn giao hoặc hoàn tất đơn tại cửa hàng.', FALSE, CURRENT_TIMESTAMP),
    ('ORDER_VIEW_OWN', 'ORDER', 'Xem đơn của chính mình; phải kiểm tra chủ sở hữu tài nguyên.', FALSE, CURRENT_TIMESTAMP),

    -- Thanh toán và hoàn tiền
    ('PAYMENT_VIEW', 'PAYMENT', 'Xem giao dịch trong phạm vi.', FALSE, CURRENT_TIMESTAMP),
    ('PAYMENT_RECORD', 'PAYMENT', 'Ghi nhận hoặc xác minh thanh toán thủ công.', FALSE, CURRENT_TIMESTAMP),
    ('REFUND_CREATE', 'PAYMENT', 'Tạo yêu cầu hoàn tiền, không tự duyệt.', FALSE, CURRENT_TIMESTAMP),
    ('REFUND_APPROVE', 'PAYMENT', 'Phê duyệt hoàn tiền; tách khỏi quyền tạo yêu cầu.', FALSE, CURRENT_TIMESTAMP),
    ('REFUND_EXECUTE', 'PAYMENT', 'Thực hiện hoàn tiền đã duyệt.', FALSE, CURRENT_TIMESTAMP),
    ('PAYMENT_RECONCILE', 'PAYMENT', 'Đối soát và ghi nhận sai lệch.', FALSE, CURRENT_TIMESTAMP),

    -- Giao hàng
    ('DELIVERY_VIEW', 'DELIVERY', 'Xem thông tin giao hàng trong phạm vi.', FALSE, CURRENT_TIMESTAMP),
    ('DELIVERY_ASSIGN', 'DELIVERY', 'Gán đơn cho đơn vị/nhân viên giao hàng.', FALSE, CURRENT_TIMESTAMP),
    ('DELIVERY_UPDATE_STATUS', 'DELIVERY', 'Cập nhật trạng thái giao hàng.', FALSE, CURRENT_TIMESTAMP),
    ('DELIVERY_CONFIRM', 'DELIVERY', 'Xác nhận bằng chứng bàn giao/giao hàng.', FALSE, CURRENT_TIMESTAMP),

    -- Bảo hành và sửa chữa
    ('WARRANTY_REQUEST_CREATE_OWN', 'WARRANTY_REPAIR', 'Tạo yêu cầu bảo hành cho sản phẩm/giao dịch của mình.', FALSE, CURRENT_TIMESTAMP),
    ('WARRANTY_VIEW', 'WARRANTY_REPAIR', 'Xem hồ sơ bảo hành trong phạm vi.', FALSE, CURRENT_TIMESTAMP),
    ('WARRANTY_UPDATE', 'WARRANTY_REPAIR', 'Cập nhật trạng thái và kết quả xử lý.', FALSE, CURRENT_TIMESTAMP),
    ('REPAIR_ASSIGN', 'WARRANTY_REPAIR', 'Phân công kỹ thuật viên.', FALSE, CURRENT_TIMESTAMP),
    ('REPAIR_UPDATE', 'WARRANTY_REPAIR', 'Ghi chẩn đoán, công việc và kết quả sửa chữa.', FALSE, CURRENT_TIMESTAMP),
    ('REPAIR_CLOSE', 'WARRANTY_REPAIR', 'Đóng hồ sơ sau khi hoàn tất và ghi nhận bàn giao.', FALSE, CURRENT_TIMESTAMP),

    -- Đổi trả
    ('RETURN_REQUEST_CREATE_OWN', 'RETURN', 'Tạo yêu cầu đổi/trả cho đơn của mình.', FALSE, CURRENT_TIMESTAMP),
    ('RETURN_VIEW', 'RETURN', 'Xem yêu cầu đổi/trả theo phạm vi.', FALSE, CURRENT_TIMESTAMP),
    ('RETURN_UPDATE', 'RETURN', 'Cập nhật hồ sơ và kết quả kiểm tra hàng trả.', FALSE, CURRENT_TIMESTAMP),
    ('RETURN_APPROVE', 'RETURN', 'Duyệt/từ chối, ghi lý do; tách khỏi quyền tạo yêu cầu.', FALSE, CURRENT_TIMESTAMP),
    ('RETURN_PROCESS', 'RETURN', 'Thực hiện đổi hàng/nhập lại tồn sau khi kiểm tra.', FALSE, CURRENT_TIMESTAMP),

    -- Khuyến mãi và đánh giá
    ('PROMOTION_VIEW', 'PROMOTION_REVIEW', 'Xem chương trình khuyến mãi.', FALSE, CURRENT_TIMESTAMP),
    ('PROMOTION_CREATE', 'PROMOTION_REVIEW', 'Tạo chương trình ở trạng thái nháp.', FALSE, CURRENT_TIMESTAMP),
    ('PROMOTION_UPDATE', 'PROMOTION_REVIEW', 'Sửa chương trình chưa kích hoạt.', FALSE, CURRENT_TIMESTAMP),
    ('PROMOTION_APPROVE', 'PROMOTION_REVIEW', 'Duyệt/kích hoạt nếu quy trình yêu cầu.', FALSE, CURRENT_TIMESTAMP),
    ('REVIEW_CREATE_OWN', 'PROMOTION_REVIEW', 'Tạo đánh giá của chính mình.', FALSE, CURRENT_TIMESTAMP),
    ('REVIEW_MODERATE', 'PROMOTION_REVIEW', 'Ẩn/hiện hoặc xử lý đánh giá vi phạm.', FALSE, CURRENT_TIMESTAMP),

    -- Báo cáo
    ('REPORT_SALES_VIEW', 'REPORT', 'Xem báo cáo doanh thu trong phạm vi.', FALSE, CURRENT_TIMESTAMP),
    ('REPORT_ORDER_VIEW', 'REPORT', 'Xem báo cáo đơn hàng.', FALSE, CURRENT_TIMESTAMP),
    ('REPORT_INVENTORY_VIEW', 'REPORT', 'Xem báo cáo tồn kho.', FALSE, CURRENT_TIMESTAMP),
    ('REPORT_PROCUREMENT_VIEW', 'REPORT', 'Xem báo cáo mua hàng/nhà cung cấp.', FALSE, CURRENT_TIMESTAMP),
    ('REPORT_SERVICE_VIEW', 'REPORT', 'Xem báo cáo bảo hành, sửa chữa và đổi trả.', FALSE, CURRENT_TIMESTAMP),
    ('REPORT_EXPORT', 'REPORT', 'Xuất báo cáo; cân nhắc dữ liệu nhạy cảm trong báo cáo.', FALSE, CURRENT_TIMESTAMP),

    -- Cấu hình và nhật ký hệ thống
    ('SYSTEM_CONFIG_VIEW', 'SYSTEM', 'Xem cấu hình hệ thống.', FALSE, CURRENT_TIMESTAMP),
    ('SYSTEM_CONFIG_UPDATE', 'SYSTEM', 'Sửa cấu hình; cấu hình nhạy cảm cần xác thực bổ sung và audit.', FALSE, CURRENT_TIMESTAMP),
    ('AUDIT_LOG_VIEW', 'SYSTEM', 'Xem nhật ký về tài khoản, quyền và thao tác quản trị / Tra cứu nhật ký kiểm toán.', FALSE, CURRENT_TIMESTAMP),
    ('AUDIT_LOG_EXPORT', 'SYSTEM', 'Xuất nhật ký nếu chính sách cho phép.', FALSE, CURRENT_TIMESTAMP)
ON CONFLICT (permission_key) DO NOTHING;
