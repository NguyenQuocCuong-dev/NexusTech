-- ============================================================================
-- Seed 03: Brands, Categories, Products, Images, Variants, Price Lists & Items
-- ============================================================================

-- Brands
INSERT INTO brands (id, name)
VALUES
    (1, 'Apple'),
    (2, 'Samsung'),
    (3, 'Dell'),
    (4, 'ASUS'),
    (5, 'Sony'),
    (6, 'Logitech')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('brands', 'id'), COALESCE((SELECT MAX(id) FROM brands), 1), true);

-- Categories (parent categories first, then child categories; CategoryStatusEnum: ACTIVE, INACTIVE, DELETED)
INSERT INTO categories (id, name, parent_id, status)
VALUES
    (1, 'Điện thoại',        NULL, 'ACTIVE'),
    (2, 'Laptop',            NULL, 'ACTIVE'),
    (3, 'Phụ kiện',          NULL, 'ACTIVE'),
    (4, 'Smartphone Cao Cấp', 1,   'ACTIVE'),
    (5, 'Ultrabook',          2,   'ACTIVE'),
    (6, 'Laptop Gaming',      2,   'ACTIVE'),
    (7, 'Tai nghe & Âm thanh', 3,  'ACTIVE'),
    (8, 'Chuột & Bàn phím',   3,   'ACTIVE')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('categories', 'id'), COALESCE((SELECT MAX(id) FROM categories), 1), true);

-- Products (ProductStatusEnum: DRAFT, ACTIVE, INACTIVE, OUT_OF_STOCK, DISCONTINUED, DELETED)
INSERT INTO products (id, name, category_id, brand_id, description, status, created_by_account_id, created_at, updated_at)
VALUES
    (1, 'iPhone 16 Pro Max',        4, 1, 'Flagship Apple với chip A18 Pro, khung Titan và camera 48MP ProRAW.',                  'ACTIVE', 2, '2026-01-05 09:00:00', '2026-01-05 09:00:00'),
    (2, 'Samsung Galaxy S25 Ultra', 4, 2, 'Điện thoại cao cấp tích hợp bút S-Pen, màn hình Dynamic AMOLED 2X và Galaxy AI.',      'ACTIVE', 2, '2026-01-05 09:15:00', '2026-01-05 09:15:00'),
    (3, 'MacBook Pro 14 M4',        5, 1, 'Laptop chuyên nghiệp dùng chip Apple M4, màn hình Liquid Retina XDR 120Hz.',           'ACTIVE', 2, '2026-01-05 09:30:00', '2026-01-05 09:30:00'),
    (4, 'Dell XPS 13 9345',         5, 3, 'Ultrabook siêu mỏng nhẹ thiết kế nhôm CNC, thời lượng pin bền bỉ cho doanh nhân.',     'ACTIVE', 2, '2026-01-05 09:45:00', '2026-01-05 09:45:00'),
    (5, 'ASUS ROG Zephyrus G16',    6, 4, 'Laptop gaming mỏng nhẹ với màn hình OLED 240Hz và GPU RTX 4070.',                      'ACTIVE', 2, '2026-01-05 10:00:00', '2026-01-05 10:00:00'),
    (6, 'Sony WH-1000XM5',          7, 5, 'Tai nghe chụp tai chống ồn chủ động hàng đầu với 8 micro và pin 30 giờ.',              'ACTIVE', 2, '2026-01-05 10:15:00', '2026-01-05 10:15:00'),
    (7, 'Logitech MX Master 3S',    8, 6, 'Chuột không dây công thái học, cảm biến 8000 DPI, cuộn điện từ MagSpeed siêu êm.',     'ACTIVE', 2, '2026-01-05 10:30:00', '2026-01-05 10:30:00'),
    (8, 'Samsung Galaxy Z Fold6',   4, 2, 'Điện thoại màn hình gập thế hệ mới tối ưu đa nhiệm, đang chuẩn bị mở bán.',            'DRAFT',  2, '2026-02-01 10:00:00', '2026-02-01 10:00:00')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('products', 'id'), COALESCE((SELECT MAX(id) FROM products), 1), true);

-- Product Images
INSERT INTO product_images (id, product_id, url, sort_order)
VALUES
    (1,  1, 'https://cdn.nexustech.vn/products/iphone-16-pro-max-front.jpg',  0),
    (2,  1, 'https://cdn.nexustech.vn/products/iphone-16-pro-max-back.jpg',   1),
    (3,  2, 'https://cdn.nexustech.vn/products/galaxy-s25-ultra-front.jpg',   0),
    (4,  2, 'https://cdn.nexustech.vn/products/galaxy-s25-ultra-spen.jpg',    1),
    (5,  3, 'https://cdn.nexustech.vn/products/macbook-pro-14-m4-main.jpg',   0),
    (6,  4, 'https://cdn.nexustech.vn/products/dell-xps-13-9345-main.jpg',    0),
    (7,  5, 'https://cdn.nexustech.vn/products/rog-zephyrus-g16-main.jpg',    0),
    (8,  6, 'https://cdn.nexustech.vn/products/sony-wh-1000xm5-black.jpg',    0),
    (9,  7, 'https://cdn.nexustech.vn/products/logitech-mx-master-3s.jpg',    0),
    (10, 8, 'https://cdn.nexustech.vn/products/galaxy-z-fold6-preview.jpg',   0)
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('product_images', 'id'), COALESCE((SELECT MAX(id) FROM product_images), 1), true);

-- Product Variants (ProductVariantStatusEnum: ACTIVE, INACTIVE, DISCONTINUED, DELETED)
INSERT INTO product_variants (id, product_id, sku, attributes, base_price, status)
VALUES
    (1,  1, 'IP16PM-256-TI-DESERT',  '{"storage":"256GB","color":"Desert Titanium"}',         34990000.00, 'ACTIVE'),
    (2,  1, 'IP16PM-512-TI-BLACK',   '{"storage":"512GB","color":"Black Titanium"}',          40990000.00, 'ACTIVE'),
    (3,  2, 'S25U-256-TI-GRAY',      '{"storage":"256GB","color":"Titanium Gray"}',           31990000.00, 'ACTIVE'),
    (4,  2, 'S25U-512-TI-BLACK',     '{"storage":"512GB","color":"Titanium Black"}',          35990000.00, 'ACTIVE'),
    (5,  3, 'MBP14-M4-16-512-BLK',   '{"ram":"16GB","ssd":"512GB","color":"Space Black"}',    39990000.00, 'ACTIVE'),
    (6,  3, 'MBP14-M4-24-1TB-SLV',   '{"ram":"24GB","ssd":"1TB","color":"Silver"}',           49990000.00, 'ACTIVE'),
    (7,  4, 'XPS13-9345-16-512-PLT', '{"ram":"16GB","ssd":"512GB","color":"Platinum"}',       32990000.00, 'ACTIVE'),
    (8,  5, 'ROG-G16-32-1TB-4070',   '{"ram":"32GB","ssd":"1TB","gpu":"RTX 4070"}',           54990000.00, 'ACTIVE'),
    (9,  6, 'SONY-XM5-BLACK',        '{"color":"Black"}',                                      7990000.00, 'ACTIVE'),
    (10, 6, 'SONY-XM5-SILVER',       '{"color":"Platinum Silver"}',                            7990000.00, 'ACTIVE'),
    (11, 7, 'LOGI-MX3S-GRAPHITE',    '{"color":"Graphite"}',                                   2490000.00, 'ACTIVE'),
    (12, 8, 'ZFOLD6-256-NAVY',       '{"storage":"256GB","color":"Navy"}',                    41990000.00, 'INACTIVE')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('product_variants', 'id'), COALESCE((SELECT MAX(id) FROM product_variants), 1), true);

-- Price Lists (PriceListStatusEnum: DRAFT, PENDING, APPROVED, REJECTED)
INSERT INTO price_lists (id, name, proposed_by_account_id, approved_by_account_id, status, effective_from, approved_at, created_at)
VALUES
    (1, 'Bảng giá bán lẻ chuẩn Quý 1/2026',    2, 1,    'APPROVED', '2026-01-10 00:00:00', '2026-01-08 15:00:00', '2026-01-06 10:00:00'),
    (2, 'Bảng giá ưu đãi Mùa Hè 2026',         2, NULL, 'PENDING',  '2026-05-01 00:00:00', NULL,                  '2026-04-15 11:00:00'),
    (3, 'Bảng giá dự thảo Back To School 2026', 2, NULL, 'DRAFT',    '2026-08-01 00:00:00', NULL,                  '2026-04-20 09:30:00')
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('price_lists', 'id'), COALESCE((SELECT MAX(id) FROM price_lists), 1), true);

-- Price List Items
INSERT INTO price_list_items (id, price_list_id, product_variant_id, price)
VALUES
    (1,  1, 1,  33990000.00),
    (2,  1, 2,  39990000.00),
    (3,  1, 3,  30990000.00),
    (4,  1, 4,  34990000.00),
    (5,  1, 5,  38990000.00),
    (6,  1, 6,  48990000.00),
    (7,  1, 7,  31990000.00),
    (8,  1, 8,  53990000.00),
    (9,  1, 9,   7490000.00),
    (10, 1, 10,  7490000.00),
    (11, 1, 11,  2290000.00),
    (12, 2, 1,  32990000.00),
    (13, 2, 3,  29990000.00),
    (14, 2, 9,   6990000.00),
    (15, 2, 11,  2090000.00)
ON CONFLICT DO NOTHING;

SELECT setval(pg_get_serial_sequence('price_list_items', 'id'), COALESCE((SELECT MAX(id) FROM price_list_items), 1), true);
