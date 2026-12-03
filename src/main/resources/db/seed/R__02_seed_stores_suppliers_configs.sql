-- ============================================================================
-- Seed 02: Stores, Suppliers, System Configs
-- ============================================================================

-- Stores & Warehouses (StoreTypeEnum: STORE, WAREHOUSE)
INSERT INTO stores (id, name, type, address, created_at)
VALUES
    (1, 'NexusTech Flagship Quận 1',    'STORE',     '250 Nguyễn Thị Minh Khai, Quận 1, TP. Hồ Chí Minh', '2026-01-01 08:00:00'),
    (2, 'NexusTech Showroom Cầu Giấy',  'STORE',     '118 Xuân Thủy, Quận Cầu Giấy, Hà Nội',              '2026-01-01 08:00:00'),
    (3, 'Kho Tổng Miền Nam - Thủ Đức',  'WAREHOUSE', 'Lô B2, Khu Công Nghệ Cao, TP. Thủ Đức, TP. HCM',    '2026-01-01 08:00:00'),
    (4, 'Kho Trung Chuyển Miền Bắc',    'WAREHOUSE', 'KCN Quang Minh, Huyện Mê Linh, Hà Nội',             '2026-01-01 08:00:00')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('stores', 'id'), COALESCE((SELECT MAX(id) FROM stores), 1), true);

-- Suppliers (SupplierStatusEnum: ACTIVE, INACTIVE, DELETED)
INSERT INTO suppliers (id, name, contact_info, status, created_at)
VALUES
    (1, 'Apple Authorized Distributor VN',  'contact@apple-dist.vn | 028-3822-1111 | Quận 1, TP. HCM',         'ACTIVE',   '2026-01-02 09:00:00'),
    (2, 'Samsung Electronics Vietnam',      'b2b@samsung.vn | 028-3915-2222 | Quận 1, TP. HCM',                'ACTIVE',   '2026-01-02 09:05:00'),
    (3, 'Digiworld Corporation (DGW)',      'sales@dgw.com.vn | 028-3929-0059 | Quận 3, TP. HCM',              'ACTIVE',   '2026-01-02 09:10:00'),
    (4, 'Synnex FPT Distribution',          'order@synnexfpt.com | 024-7300-6666 | Quận Cầu Giấy, Hà Nội',     'ACTIVE',   '2026-01-02 09:15:00'),
    (5, 'Phụ Kiện Công Nghệ Minh Phát',     'info@minhphattech.vn | 028-3865-9999 | Quận 10, TP. HCM',         'INACTIVE', '2025-10-15 10:00:00')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('suppliers', 'id'), COALESCE((SELECT MAX(id) FROM suppliers), 1), true);

-- System Configs
INSERT INTO system_configs (id, config_key, config_value, updated_by_account_id, updated_at)
VALUES
    (1, 'ORDER_AUTO_CANCEL_HOURS',       '24',                       1, '2026-01-05 08:00:00'),
    (2, 'RETURN_WINDOW_DAYS',            '14',                       1, '2026-01-05 08:00:00'),
    (3, 'DEFAULT_WARRANTY_MONTHS',       '12',                       1, '2026-01-05 08:00:00'),
    (4, 'LOYALTY_POINTS_PER_100K_VND',   '10',                       1, '2026-01-05 08:00:00'),
    (5, 'SUPPORT_HOTLINE',               '1800-6868',                1, '2026-01-05 08:00:00'),
    (6, 'DEFAULT_CURRENCY',              'VND',                      1, '2026-01-05 08:00:00')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('system_configs', 'id'), COALESCE((SELECT MAX(id) FROM system_configs), 1), true);
