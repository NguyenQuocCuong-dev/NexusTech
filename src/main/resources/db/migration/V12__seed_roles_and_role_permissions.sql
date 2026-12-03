-- Seed sample roles based on Notion "Nghiệp vụ (bussiness)" & "Danh sách nghiệp vụ hệ thống"
INSERT INTO roles (name, description, is_system_protected, status, created_at)
VALUES
    ('ADMIN', 'Quản trị viên hệ thống, quản lý toàn bộ chức năng, tài khoản, phân quyền, cấu hình và phê duyệt.', TRUE, 'ACTIVE', CURRENT_TIMESTAMP),
    ('MANAGER', 'Quản lý vận hành: sản phẩm, đề xuất giá, kho, kiểm kê, đơn nhập hàng, bảo hành và báo cáo.', FALSE, 'ACTIVE', CURRENT_TIMESTAMP),
    ('SALES_STAFF', 'Nhân viên bán hàng tại cửa hàng: tư vấn, tra cứu tồn kho, tạo đơn tại quầy, ghi nhận thanh toán và tiếp nhận bảo hành.', FALSE, 'ACTIVE', CURRENT_TIMESTAMP),
    ('CUSTOMER', 'Khách hàng: xem sản phẩm, quản lý hồ sơ cá nhân, đặt hàng online, theo dõi đơn, yêu cầu bảo hành/đổi trả và đánh giá.', TRUE, 'ACTIVE', CURRENT_TIMESTAMP),
    ('WAREHOUSE_STAFF', 'Nhân viên kho (nhóm mở rộng): phụ trách nhập kho, kiểm kê và yêu cầu điều chuyển kho.', FALSE, 'ACTIVE', CURRENT_TIMESTAMP),
    ('REPAIR_TECHNICIAN', 'Kỹ thuật viên sửa chữa (nhóm mở rộng): kiểm tra, chẩn đoán và cập nhật kết quả sửa chữa thiết bị.', FALSE, 'ACTIVE', CURRENT_TIMESTAMP)
ON CONFLICT (name) DO NOTHING;

-- ADMIN: sở hữu toàn bộ quyền đang hoạt động (để đảm bảo nguyên tắc Admin chỉ gán được quyền mình sở hữu)
INSERT INTO role_permissions (role_id, permission_id, granted_at)
SELECT r.id, p.id, CURRENT_TIMESTAMP
FROM roles r
CROSS JOIN permissions p
WHERE r.name = 'ADMIN'
  AND p.is_deprecated = FALSE
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- MANAGER: quản lý vận hành (không mặc định có PURCHASE_ORDER_APPROVE / PRICE_APPROVE)
INSERT INTO role_permissions (role_id, permission_id, granted_at)
SELECT r.id, p.id, CURRENT_TIMESTAMP
FROM roles r
JOIN permissions p ON p.permission_key IN (
    'PRODUCT_VIEW',
    'PRODUCT_CREATE',
    'PRODUCT_UPDATE',
    'PRODUCT_DELETE',
    'CATEGORY_MANAGE',
    'PRICE_VIEW',
    'PRICE_UPDATE',
    'INVENTORY_VIEW',
    'INVENTORY_ADJUST',
    'INVENTORY_TRANSFER_CREATE',
    'STOCKTAKE_CREATE',
    'STOCKTAKE_RECONCILE',
    'GOODS_RECEIPT_VIEW',
    'GOODS_RECEIPT_CREATE',
    'GOODS_RECEIPT_CONFIRM',
    'SUPPLIER_VIEW',
    'SUPPLIER_CREATE',
    'SUPPLIER_UPDATE',
    'PURCHASE_ORDER_VIEW',
    'PURCHASE_ORDER_CREATE',
    'PURCHASE_ORDER_UPDATE',
    'PURCHASE_ORDER_SUBMIT',
    'ORDER_VIEW',
    'ORDER_UPDATE',
    'ORDER_CONFIRM',
    'ORDER_FULFILL',
    'ORDER_CANCEL',
    'PAYMENT_VIEW',
    'REFUND_CREATE',
    'DELIVERY_VIEW',
    'DELIVERY_ASSIGN',
    'DELIVERY_CONFIRM',
    'WARRANTY_VIEW',
    'WARRANTY_UPDATE',
    'REPAIR_ASSIGN',
    'REPAIR_CLOSE',
    'RETURN_VIEW',
    'RETURN_UPDATE',
    'RETURN_PROCESS',
    'PROMOTION_VIEW',
    'PROMOTION_CREATE',
    'PROMOTION_UPDATE',
    'REVIEW_MODERATE',
    'REPORT_SALES_VIEW',
    'REPORT_ORDER_VIEW',
    'REPORT_INVENTORY_VIEW',
    'REPORT_PROCUREMENT_VIEW',
    'REPORT_SERVICE_VIEW'
)
WHERE r.name = 'MANAGER'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- SALES_STAFF: nhân viên bán hàng tại cửa hàng
INSERT INTO role_permissions (role_id, permission_id, granted_at)
SELECT r.id, p.id, CURRENT_TIMESTAMP
FROM roles r
JOIN permissions p ON p.permission_key IN (
    'PRODUCT_VIEW',
    'INVENTORY_VIEW',
    'PROMOTION_VIEW',
    'ORDER_VIEW',
    'ORDER_CREATE_IN_STORE',
    'ORDER_UPDATE',
    'ORDER_CONFIRM',
    'ORDER_FULFILL',
    'PAYMENT_VIEW',
    'PAYMENT_RECORD',
    'DELIVERY_VIEW',
    'WARRANTY_VIEW',
    'WARRANTY_UPDATE',
    'RETURN_VIEW',
    'CUSTOMER_PROFILE_VIEW_OWN'
)
WHERE r.name = 'SALES_STAFF'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- CUSTOMER: khách hàng tự phục vụ trong phạm vi tài khoản của chính mình
INSERT INTO role_permissions (role_id, permission_id, granted_at)
SELECT r.id, p.id, CURRENT_TIMESTAMP
FROM roles r
JOIN permissions p ON p.permission_key IN (
    'PRODUCT_VIEW',
    'PROMOTION_VIEW',
    'CUSTOMER_PROFILE_VIEW_OWN',
    'CUSTOMER_PROFILE_UPDATE_OWN',
    'CUSTOMER_ORDER_VIEW_OWN',
    'ORDER_CREATE_ONLINE',
    'ORDER_VIEW_OWN',
    'ORDER_CANCEL',
    'WARRANTY_REQUEST_CREATE_OWN',
    'RETURN_REQUEST_CREATE_OWN',
    'REVIEW_CREATE_OWN'
)
WHERE r.name = 'CUSTOMER'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- WAREHOUSE_STAFF (tùy chọn): nhập kho, kiểm kê, điều chuyển
INSERT INTO role_permissions (role_id, permission_id, granted_at)
SELECT r.id, p.id, CURRENT_TIMESTAMP
FROM roles r
JOIN permissions p ON p.permission_key IN (
    'INVENTORY_VIEW',
    'GOODS_RECEIPT_VIEW',
    'GOODS_RECEIPT_CREATE',
    'STOCKTAKE_CREATE',
    'INVENTORY_TRANSFER_CREATE'
)
WHERE r.name = 'WAREHOUSE_STAFF'
ON CONFLICT (role_id, permission_id) DO NOTHING;

-- REPAIR_TECHNICIAN (tùy chọn): xem bảo hành được giao và cập nhật sửa chữa
INSERT INTO role_permissions (role_id, permission_id, granted_at)
SELECT r.id, p.id, CURRENT_TIMESTAMP
FROM roles r
JOIN permissions p ON p.permission_key IN (
    'WARRANTY_VIEW',
    'REPAIR_UPDATE'
)
WHERE r.name = 'REPAIR_TECHNICIAN'
ON CONFLICT (role_id, permission_id) DO NOTHING;
