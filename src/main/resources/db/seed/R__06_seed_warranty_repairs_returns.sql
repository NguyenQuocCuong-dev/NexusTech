-- ============================================================================
-- Seed 06: Warranty Requests, Repair Records & Return Requests
-- ============================================================================

-- Warranty Requests (WarrantyRequestStatusEnum: SUBMITTED, INTAKE, ASSIGNED, IN_PROGRESS, CLOSED)
INSERT INTO warranty_requests (id, customer_id, order_item_id, product_variant_id, intake_by_account_id, assigned_to_account_id, description, status, created_at)
VALUES
    (1, 2, 3, 5, 3,    5,    'Quạt tản nhiệt MacBook Pro phát ra tiếng ồn lớn khi chạy tải nặng.',   'CLOSED',      '2026-02-01 09:30:00'),
    (2, 1, 1, 1, 3,    5,    'Loa ngoài iPhone 16 Pro Max bị rè nhẹ khi mở âm lượng trên 80%.',      'IN_PROGRESS', '2026-02-14 14:00:00'),
    (3, 3, 4, 3, NULL, NULL, 'Bút S-Pen kết nối Bluetooth chập chờn cần kiểm tra bảo hành.',         'SUBMITTED',   '2026-02-18 11:00:00')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('warranty_requests', 'id'), COALESCE((SELECT MAX(id) FROM warranty_requests), 1), true);

-- Repair Records (RepairRecordStatusEnum: IN_PROGRESS, COMPLETED)
INSERT INTO repair_records (id, warranty_request_id, technician_account_id, closed_by_account_id, diagnosis, work_performed, cost, status, closed_at, created_at)
VALUES
    (1, 1, 5, 2,    'Lỗi bạc đạn quạt tản nhiệt bên trái.',                      'Thay mới cụm quạt tản nhiệt chính hãng Apple theo diện bảo hành và vệ sinh máy.', 0.00, 'COMPLETED',   '2026-02-04 16:30:00', '2026-02-01 13:00:00'),
    (2, 2, 5, NULL, 'Đang kiểm tra màng loa dưới và đo trở kháng mạch âm thanh.', 'Đã vệ sinh lưới loa, đang tiến hành test bài kiểm tra âm thanh 24 giờ.',           0.00, 'IN_PROGRESS', NULL,                  '2026-02-15 09:00:00')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('repair_records', 'id'), COALESCE((SELECT MAX(id) FROM repair_records), 1), true);

-- Return Requests (ReturnRequestStatusEnum: SUBMITTED, APPROVED, REJECTED, PROCESSED)
INSERT INTO return_requests (id, order_item_id, customer_id, approved_by_account_id, processed_by_account_id, reason, status, approved_at, processed_at, created_at)
VALUES
    (1, 2, 1, 1,    2,    'Chuột hơi lớn so với tay, sản phẩm còn nguyên hộp và phụ kiện.', 'PROCESSED', '2026-01-29 10:00:00', '2026-01-31 15:00:00', '2026-01-28 16:00:00'),
    (2, 5, 3, NULL, NULL, 'Muốn đổi sang phiên bản màu Platinum Silver.',                   'SUBMITTED', NULL,                  NULL,                  '2026-02-17 18:00:00')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('return_requests', 'id'), COALESCE((SELECT MAX(id) FROM return_requests), 1), true);
