-- ============================================================================
-- Seed 05: Orders, Order Items, Order Status History, Payments, Refunds & Deliveries
-- ============================================================================

-- Orders (OrderChannelEnum: ONLINE, IN_STORE; OrderStatusEnum: NEW, CONFIRMED, PROCESSING, SHIPPING, COMPLETED, CANCELLED)
INSERT INTO orders (id, channel, account_id, created_by_account_id, store_id, status, cancel_reason, total_amount, created_at, updated_at)
VALUES
    (1, 'ONLINE',   6, 6, 1, 'COMPLETED', NULL,                                          36280000.00, '2026-01-20 10:00:00', '2026-01-22 15:30:00'),
    (2, 'IN_STORE', 7, 3, 1, 'COMPLETED', NULL,                                          38990000.00, '2026-01-25 14:15:00', '2026-01-25 14:45:00'),
    (3, 'ONLINE',   8, 8, 2, 'SHIPPING',  NULL,                                          38480000.00, '2026-02-10 09:30:00', '2026-02-11 11:00:00'),
    (4, 'ONLINE',   6, 6, 1, 'CONFIRMED', NULL,                                           7490000.00, '2026-02-15 16:00:00', '2026-02-15 16:30:00'),
    (5, 'ONLINE',   7, 7, 2, 'CANCELLED', 'Khách hàng đổi ý, muốn đặt phiên bản 512GB.', 31990000.00, '2026-02-05 11:00:00', '2026-02-05 13:00:00'),
    (6, 'IN_STORE', 8, 3, 1, 'NEW',       NULL,                                          53990000.00, '2026-02-18 10:20:00', '2026-02-18 10:20:00')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('orders', 'id'), COALESCE((SELECT MAX(id) FROM orders), 1), true);

-- Order Items
INSERT INTO order_items (id, order_id, product_variant_id, quantity, unit_price)
VALUES
    (1, 1, 1,  1, 33990000.00),
    (2, 1, 11, 1,  2290000.00),
    (3, 2, 5,  1, 38990000.00),
    (4, 3, 3,  1, 30990000.00),
    (5, 3, 9,  1,  7490000.00),
    (6, 4, 10, 1,  7490000.00),
    (7, 5, 7,  1, 31990000.00),
    (8, 6, 8,  1, 53990000.00)
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('order_items', 'id'), COALESCE((SELECT MAX(id) FROM order_items), 1), true);

-- Order Status History
INSERT INTO order_status_history (id, order_id, status, changed_by_account_id, changed_at)
VALUES
    (1,  1, 'NEW',        6, '2026-01-20 10:00:00'),
    (2,  1, 'CONFIRMED',  3, '2026-01-20 10:30:00'),
    (3,  1, 'PROCESSING', 4, '2026-01-20 14:00:00'),
    (4,  1, 'SHIPPING',   2, '2026-01-21 08:30:00'),
    (5,  1, 'COMPLETED',  2, '2026-01-22 15:30:00'),
    (6,  2, 'NEW',        3, '2026-01-25 14:15:00'),
    (7,  2, 'COMPLETED',  3, '2026-01-25 14:45:00'),
    (8,  3, 'NEW',        8, '2026-02-10 09:30:00'),
    (9,  3, 'CONFIRMED',  3, '2026-02-10 10:00:00'),
    (10, 3, 'SHIPPING',   2, '2026-02-11 11:00:00'),
    (11, 4, 'NEW',        6, '2026-02-15 16:00:00'),
    (12, 4, 'CONFIRMED',  3, '2026-02-15 16:30:00'),
    (13, 5, 'NEW',        7, '2026-02-05 11:00:00'),
    (14, 5, 'CANCELLED',  7, '2026-02-05 13:00:00'),
    (15, 6, 'NEW',        3, '2026-02-18 10:20:00')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('order_status_history', 'id'), COALESCE((SELECT MAX(id) FROM order_status_history), 1), true);

-- Payments (PaymentStatusEnum: PENDING, SUCCESS, FAILED, REFUNDED)
INSERT INTO payments (id, order_id, method, status, amount, recorded_by_account_id, transaction_ref, created_at)
VALUES
    (1, 1, 'VNPAY',         'SUCCESS',  36280000.00, 3, 'VNPAY-20260120-0001', '2026-01-20 10:05:00'),
    (2, 2, 'CARD',          'SUCCESS',  38990000.00, 3, 'POS-20260125-0002',   '2026-01-25 14:30:00'),
    (3, 3, 'BANK_TRANSFER', 'SUCCESS',  38480000.00, 3, 'VCB-20260210-0003',   '2026-02-10 09:45:00'),
    (4, 4, 'COD',           'PENDING',   7490000.00, 3, 'COD-20260215-0004',   '2026-02-15 16:05:00'),
    (5, 5, 'VNPAY',         'REFUNDED', 31990000.00, 3, 'VNPAY-20260205-0005', '2026-02-05 11:05:00')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('payments', 'id'), COALESCE((SELECT MAX(id) FROM payments), 1), true);

-- Refund Requests (RefundRequestStatusEnum: PENDING, APPROVED, REJECTED, EXECUTED)
INSERT INTO refund_requests (id, payment_id, requested_by_account_id, approved_by_account_id, executed_by_account_id, reason, amount, status, approved_at, executed_at, created_at)
VALUES
    (1, 5, 2, 1,    1,    'Hoàn tiền toàn bộ do khách hủy đơn trước khi đóng gói.',    31990000.00, 'EXECUTED', '2026-02-05 15:00:00', '2026-02-06 09:00:00', '2026-02-05 13:30:00'),
    (2, 1, 2, NULL, NULL, 'Hoàn tiền sản phẩm chuột Logitech MX Master 3S đã trả hàng.', 2290000.00, 'PENDING',  NULL,                  NULL,                  '2026-02-02 10:00:00')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('refund_requests', 'id'), COALESCE((SELECT MAX(id) FROM refund_requests), 1), true);

-- Deliveries (DeliveryStatusEnum: PENDING, ASSIGNED, IN_TRANSIT, DELIVERED)
INSERT INTO deliveries (id, order_id, assigned_by_account_id, confirmed_by_account_id, carrier, status, confirmed_at, created_at)
VALUES
    (1, 1, 2, 2,    'Giao Hàng Nhanh (GHN)',     'DELIVERED',  '2026-01-22 15:20:00', '2026-01-21 08:30:00'),
    (2, 3, 2, NULL, 'Viettel Post',              'IN_TRANSIT', NULL,                  '2026-02-11 10:30:00'),
    (3, 4, 2, NULL, 'Giao Hàng Tiết Kiệm (GHTK)','PENDING',    NULL,                  '2026-02-15 16:45:00')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('deliveries', 'id'), COALESCE((SELECT MAX(id) FROM deliveries), 1), true);
