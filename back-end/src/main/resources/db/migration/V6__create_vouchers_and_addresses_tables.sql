CREATE TABLE IF NOT EXISTS vouchers (
    id BIGSERIAL PRIMARY KEY,
    code VARCHAR(64) NOT NULL UNIQUE,
    discount_amount BIGINT NOT NULL,
    condition_text VARCHAR(255) NOT NULL DEFAULT '',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO vouchers (code, discount_amount, condition_text, active)
VALUES
    ('NEXUS500', 500000, 'Áp dụng cho đơn hàng từ 10.000.000₫', TRUE),
    ('WELCOME500', 500000, 'Ưu đãi thành viên mới tại NexusTech', TRUE),
    ('VIP1000', 1000000, 'Khách hàng VIP hoặc đơn từ 30.000.000₫', TRUE),
    ('NEXUSTECH2024', 1000000, 'Mã ưu đãi đặc biệt hệ thống NexusTech', TRUE)
ON CONFLICT (code) DO NOTHING;

CREATE TABLE IF NOT EXISTS user_addresses (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    label VARCHAR(64) NOT NULL DEFAULT 'Nhà riêng',
    recipient_name VARCHAR(160) NOT NULL,
    phone VARCHAR(32) NOT NULL,
    address TEXT NOT NULL,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_addresses_user_id ON user_addresses (user_id);
