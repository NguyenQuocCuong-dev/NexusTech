-- ============================================================================
-- Seed 04: Purchase Orders, Purchase Order Items, Goods Receipts & Items
-- ============================================================================

-- Purchase Orders (PurchaseOrderStatusEnum: DRAFT, SUBMITTED, APPROVED, REJECTED)
INSERT INTO purchase_orders (id, supplier_id, created_by_account_id, approved_by_account_id, status, submitted_at, approved_at, rejection_reason, created_at)
VALUES
    (1, 1, 2, 1,    'APPROVED',  '2026-01-08 10:00:00', '2026-01-08 14:30:00', NULL,                                          '2026-01-08 09:00:00'),
    (2, 2, 2, 1,    'APPROVED',  '2026-01-12 09:30:00', '2026-01-12 11:00:00', NULL,                                          '2026-01-12 08:45:00'),
    (3, 3, 2, NULL, 'SUBMITTED', '2026-02-10 15:00:00', NULL,                  NULL,                                          '2026-02-10 14:00:00'),
    (4, 4, 2, 1,    'REJECTED',  '2026-02-12 10:00:00', NULL,                  'Giá nhập cao hơn ngân sách duyệt 8%.',        '2026-02-12 09:15:00'),
    (5, 3, 2, NULL, 'DRAFT',     NULL,                  NULL,                  NULL,                                          '2026-02-18 16:00:00')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('purchase_orders', 'id'), COALESCE((SELECT MAX(id) FROM purchase_orders), 1), true);

-- Purchase Order Items
INSERT INTO purchase_order_items (id, purchase_order_id, product_variant_id, quantity_ordered, unit_cost)
VALUES
    (1, 1, 1,  20, 29500000.00),
    (2, 1, 2,  10, 34800000.00),
    (3, 1, 5,  15, 34000000.00),
    (4, 2, 3,  20, 26500000.00),
    (5, 2, 4,  10, 30200000.00),
    (6, 3, 9,  30,  5800000.00),
    (7, 3, 11, 50,  1650000.00),
    (8, 4, 8,  10, 48500000.00),
    (9, 5, 7,  12, 27800000.00)
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('purchase_order_items', 'id'), COALESCE((SELECT MAX(id) FROM purchase_order_items), 1), true);

-- Goods Receipts (GoodsReceiptStatusEnum: PENDING, CONFIRMED)
INSERT INTO goods_receipts (id, purchase_order_id, store_id, created_by_account_id, confirmed_by_account_id, status, confirmed_at, created_at)
VALUES
    (1, 1, 3, 4, 2,    'CONFIRMED', '2026-01-11 16:00:00', '2026-01-11 14:00:00'),
    (2, 2, 3, 4, 2,    'CONFIRMED', '2026-01-15 15:30:00', '2026-01-15 13:45:00'),
    (3, 3, 4, 4, NULL, 'PENDING',   NULL,                  '2026-02-15 10:00:00')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('goods_receipts', 'id'), COALESCE((SELECT MAX(id) FROM goods_receipts), 1), true);

-- Goods Receipt Items
INSERT INTO goods_receipt_items (id, goods_receipt_id, product_variant_id, quantity_expected, quantity_received, discrepancy_note)
VALUES
    (1, 1, 1,  20, 20, NULL),
    (2, 1, 2,  10, 10, NULL),
    (3, 1, 5,  15, 14, 'Thiếu 1 máy, nhà cung cấp hẹn giao bổ sung đợt sau.'),
    (4, 2, 3,  20, 20, NULL),
    (5, 2, 4,  10, 10, NULL),
    (6, 3, 9,  30, 30, NULL),
    (7, 3, 11, 50, 48, '2 hộp móp vỏ đang chờ kiểm tra đổi trả với NCC.')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('goods_receipt_items', 'id'), COALESCE((SELECT MAX(id) FROM goods_receipt_items), 1), true);
