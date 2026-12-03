-- ============================================================================
-- Seed 01: Accounts, Customers, Customer Addresses, Account Roles & Permissions
-- Default password for all seeded accounts: "password"
-- BCrypt hash: $2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi
-- ============================================================================

INSERT INTO account (id, user_name, email, phone, password_hash, status, is_last_admin_protected, created_at, updated_at)
VALUES
    (1,  'admin.system',   'admin@nexustech.vn',       '0901000001', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'ACTIVE',               TRUE,  '2026-01-01 08:00:00', '2026-01-01 08:00:00'),
    (2,  'manager.hcm',    'manager.hcm@nexustech.vn', '0901000002', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'ACTIVE',               FALSE, '2026-01-02 08:30:00', '2026-01-02 08:30:00'),
    (3,  'sales.q1',       'sales.q1@nexustech.vn',    '0901000003', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'ACTIVE',               FALSE, '2026-01-03 09:00:00', '2026-01-03 09:00:00'),
    (4,  'warehouse.hcm',  'warehouse@nexustech.vn',   '0901000004', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'ACTIVE',               FALSE, '2026-01-03 09:15:00', '2026-01-03 09:15:00'),
    (5,  'tech.repair',    'tech.repair@nexustech.vn', '0901000005', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'ACTIVE',               FALSE, '2026-01-04 08:45:00', '2026-01-04 08:45:00'),
    (6,  'nguyenvanan',    'an.nguyen@gmail.com',      '0912000001', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'ACTIVE',               FALSE, '2026-01-10 10:00:00', '2026-01-10 10:00:00'),
    (7,  'tranthibinh',    'binh.tran@gmail.com',      '0912000002', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'ACTIVE',               FALSE, '2026-01-12 14:20:00', '2026-01-12 14:20:00'),
    (8,  'lehoangcuong',   'cuong.le@gmail.com',       '0912000003', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'ACTIVE',               FALSE, '2026-01-15 16:45:00', '2026-01-15 16:45:00'),
    (9,  'phamminhdung',   'dung.pham@gmail.com',      '0912000004', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'PENDING_VERIFICATION', FALSE, '2026-02-01 11:10:00', '2026-02-01 11:10:00'),
    (10, 'sales.inactive', 'sales.old@nexustech.vn',   '0901000010', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'DISABLED',             FALSE, '2025-11-01 08:00:00', '2026-01-20 17:00:00')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('account', 'id'), COALESCE((SELECT MAX(id) FROM account), 1), true);

-- Customers (1-to-1 with customer accounts)
INSERT INTO customer (id, account_id, loyalty_points, created_at)
VALUES
    (1, 6, 1250, '2026-01-10 10:00:00'),
    (2, 7, 540,  '2026-01-12 14:20:00'),
    (3, 8, 3200, '2026-01-15 16:45:00'),
    (4, 9, 0,    '2026-02-01 11:10:00')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('customer', 'id'), COALESCE((SELECT MAX(id) FROM customer), 1), true);

-- Customer Addresses
INSERT INTO customer_addresses (id, customer_id, recipient_name, phone, address_line, is_default, created_at)
VALUES
    (1, 1, 'Nguyễn Văn An',  '0912000001', '123 Lê Lợi, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',      TRUE,  '2026-01-10 10:05:00'),
    (2, 1, 'Nguyễn Văn An',  '0912000001', '45 Điện Biên Phủ, Phường Đa Kao, Quận 1, TP. Hồ Chí Minh',   FALSE, '2026-01-18 09:30:00'),
    (3, 2, 'Trần Thị Bình',  '0912000002', '88 Nguyễn Trãi, Phường Thượng Đình, Quận Thanh Xuân, Hà Nội', TRUE,  '2026-01-12 14:25:00'),
    (4, 3, 'Lê Hoàng Cường', '0912000003', '210 Bạch Đằng, Phường Hải Châu 1, Quận Hải Châu, Đà Nẵng',   TRUE,  '2026-01-15 16:50:00'),
    (5, 4, 'Phạm Minh Dũng', '0912000004', '15 Võ Văn Tần, Phường 6, Quận 3, TP. Hồ Chí Minh',           TRUE,  '2026-02-01 11:15:00')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('customer_addresses', 'id'), COALESCE((SELECT MAX(id) FROM customer_addresses), 1), true);

-- Account Roles (resolved by role name seeded in V12)
INSERT INTO account_roles (account_id, role_id, assigned_by_account_id, assigned_at)
SELECT v.account_id, r.id, v.assigned_by, v.assigned_at
FROM (VALUES
    (1,  'ADMIN',             1, '2026-01-01 08:00:00'::TIMESTAMP),
    (2,  'MANAGER',           1, '2026-01-02 08:35:00'::TIMESTAMP),
    (3,  'SALES_STAFF',       1, '2026-01-03 09:05:00'::TIMESTAMP),
    (4,  'WAREHOUSE_STAFF',   1, '2026-01-03 09:20:00'::TIMESTAMP),
    (5,  'REPAIR_TECHNICIAN', 1, '2026-01-04 08:50:00'::TIMESTAMP),
    (6,  'CUSTOMER',          1, '2026-01-10 10:00:00'::TIMESTAMP),
    (7,  'CUSTOMER',          1, '2026-01-12 14:20:00'::TIMESTAMP),
    (8,  'CUSTOMER',          1, '2026-01-15 16:45:00'::TIMESTAMP),
    (9,  'CUSTOMER',          1, '2026-02-01 11:10:00'::TIMESTAMP),
    (10, 'SALES_STAFF',       1, '2025-11-01 08:05:00'::TIMESTAMP)
) AS v(account_id, role_name, assigned_by, assigned_at)
JOIN roles r ON r.name = v.role_name
ON CONFLICT DO NOTHING;

-- Account Permissions (explicit direct grants beyond role defaults)
INSERT INTO account_permissions (account_id, permission_id, granted_by_account_id, granted_at)
SELECT v.account_id, p.id, v.granted_by, v.granted_at
FROM (VALUES
    (2, 'REPORT_EXPORT', 1, '2026-01-05 10:00:00'::TIMESTAMP),
    (3, 'ORDER_CANCEL',  1, '2026-01-06 10:00:00'::TIMESTAMP)
) AS v(account_id, permission_key, granted_by, granted_at)
JOIN permissions p ON p.permission_key = v.permission_key
ON CONFLICT DO NOTHING;
