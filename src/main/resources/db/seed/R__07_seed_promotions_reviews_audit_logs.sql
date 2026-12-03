-- ============================================================================
-- Seed 07: Promotions, Promotion Usages, Reviews & Audit Logs
-- ============================================================================

-- Promotions (PromotionStatusEnum: DRAFT, PENDING, ACTIVE, EXPIRED)
INSERT INTO promotions (id, code, name, discount_type, discount_value, start_at, end_at, usage_limit, created_by_account_id, approved_by_account_id, status, approved_at, created_at)
VALUES
    (1, 'NEXUS10',     'Giảm 10% phụ kiện công nghệ',         'PERCENTAGE',   10.00,     '2026-01-15 00:00:00', '2026-06-30 23:59:59', 500,  2, 1,    'ACTIVE',  '2026-01-14 15:00:00', '2026-01-13 10:00:00'),
    (2, 'WELCOME500K', 'Giảm 500.000đ cho đơn hàng đầu tiên', 'FIXED_AMOUNT', 500000.00, '2026-01-01 00:00:00', '2026-12-31 23:59:59', 1000, 2, 1,    'ACTIVE',  '2026-01-01 09:00:00', '2025-12-28 14:00:00'),
    (3, 'TET2026',     'Ưu đãi Tết Nguyên Đán 2026',          'FIXED_AMOUNT', 1000000.00,'2026-01-20 00:00:00', '2026-02-05 23:59:59', 200,  2, 1,    'EXPIRED', '2026-01-18 11:00:00', '2026-01-17 09:00:00'),
    (4, 'SUMMER2026',  'Chào Hè rực rỡ giảm 15%',             'PERCENTAGE',   15.00,     '2026-05-01 00:00:00', '2026-07-31 23:59:59', 300,  2, NULL, 'PENDING', NULL,                  '2026-02-16 10:30:00')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('promotions', 'id'), COALESCE((SELECT MAX(id) FROM promotions), 1), true);

-- Promotion Usages
INSERT INTO promotion_usages (id, promotion_id, order_id, customer_id, used_at)
VALUES
    (1, 2, 1, 1, '2026-01-20 10:00:00'),
    (2, 1, 3, 3, '2026-02-10 09:30:00')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('promotion_usages', 'id'), COALESCE((SELECT MAX(id) FROM promotion_usages), 1), true);

-- Reviews (ReviewStatusEnum: VISIBLE, HIDDEN)
INSERT INTO reviews (id, customer_id, product_id, order_item_id, moderated_by_account_id, rating, comment, status, created_at)
VALUES
    (1, 1, 1, 1, NULL, 5, 'Máy đẹp, khung Titan cầm rất chắc tay, giao hàng nhanh và đóng gói cẩn thận.',        'VISIBLE', '2026-01-24 19:00:00'),
    (2, 2, 3, 3, NULL, 5, 'MacBook Pro M4 hiệu năng cực mạnh, nhân viên cửa hàng Quận 1 tư vấn rất nhiệt tình.', 'VISIBLE', '2026-01-27 11:30:00'),
    (3, 1, 7, 2, NULL, 3, 'Con lăn MagSpeed rất mượt nhưng form chuột hơi lớn với cỡ tay nhỏ.',                  'VISIBLE', '2026-01-26 20:15:00'),
    (4, 3, 2, 4, 2,    1, 'Nội dung spam quảng cáo không liên quan đến sản phẩm.',                               'HIDDEN',  '2026-02-12 08:00:00')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('reviews', 'id'), COALESCE((SELECT MAX(id) FROM reviews), 1), true);

-- Audit Logs
INSERT INTO audit_logs (id, actor_account_id, action, entity_type, entity_id, metadata, created_at)
VALUES
    (1, 1, 'PRICE_LIST_APPROVE',     'PRICE_LIST',     1, '{"name":"Bảng giá bán lẻ chuẩn Quý 1/2026","status":"APPROVED"}',               '2026-01-08 15:00:00'),
    (2, 1, 'PURCHASE_ORDER_APPROVE', 'PURCHASE_ORDER', 1, '{"supplierId":1,"status":"APPROVED"}',                                          '2026-01-08 14:30:00'),
    (3, 1, 'ACCOUNT_DISABLE',        'ACCOUNT',        10,'{"userName":"sales.inactive","reason":"Nhân viên đã nghỉ việc"}',               '2026-01-20 17:00:00'),
    (4, 1, 'REFUND_EXECUTE',         'REFUND_REQUEST', 1, '{"paymentId":5,"amount":31990000,"method":"VNPAY"}',                            '2026-02-06 09:00:00'),
    (5, 2, 'REVIEW_MODERATE',        'REVIEW',         4, '{"status":"HIDDEN","reason":"Vi phạm quy định bình luận (spam)"}',              '2026-02-12 09:15:00')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('audit_logs', 'id'), COALESCE((SELECT MAX(id) FROM audit_logs), 1), true);
