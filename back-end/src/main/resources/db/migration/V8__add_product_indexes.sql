-- Tối ưu hóa truy vấn lọc, sắp xếp và phân trang sản phẩm trực tiếp trên PostgreSQL
CREATE INDEX IF NOT EXISTS idx_products_category_lower
    ON products (LOWER(category));

CREATE INDEX IF NOT EXISTS idx_products_brand_lower
    ON products (LOWER(brand));

CREATE INDEX IF NOT EXISTS idx_products_price
    ON products (price);

CREATE INDEX IF NOT EXISTS idx_products_featured_rank
    ON products (featured DESC, review_count DESC, id ASC);
