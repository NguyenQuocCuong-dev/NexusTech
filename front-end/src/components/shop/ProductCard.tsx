import React from "react";
import { Link } from "react-router-dom";
import { formatVND } from "../../context/AppContext";
import { ROUTES } from "../../routes/routes";
import type { ProductItem } from "../../types";

interface ProductCardProps {
  product: ProductItem;
  onAddToCart: (product: ProductItem) => void;
}

export function buildProductDetailUrl(product: ProductItem): string {
  return `${ROUTES.PRODUCT_DETAIL}?id=${encodeURIComponent(String(product.id))}&slug=${encodeURIComponent(product.slug)}`;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
  const detailUrl = buildProductDetailUrl(product);
  const outOfStock = (product.stock ?? 0) <= 0;
  const hasDiscount =
    Boolean(product.originalPrice) &&
    (product.originalPrice as number) > product.price &&
    (product.discountPercent ?? 0) > 0;

  return (
    <article className="bg-surface-lowest rounded-4 p-3 shadow-sm h-100 d-flex flex-column position-relative border border-light-subtle">
      <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
        {product.badge ? (
          <span className="bg-primary-fixed text-on-primary-fixed px-2 py-1 rounded-2 nx-label-sm fw-bold text-uppercase">
            {product.badge}
          </span>
        ) : (
          <span className="bg-surface-low text-on-surface-variant px-2 py-1 rounded-2 nx-label-sm fw-semibold text-uppercase">
            {product.brand}
          </span>
        )}
        {hasDiscount ? (
          <span className="badge bg-danger rounded-pill nx-label-sm">
            -{product.discountPercent}%
          </span>
        ) : null}
      </div>

      <Link
        to={detailUrl}
        className="d-flex align-items-center justify-content-center bg-surface-low rounded-3 p-3 mb-3 text-decoration-none"
        style={{ height: 196 }}
      >
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            className="w-100 h-100 nx-object-contain"
          />
        ) : (
          <span className="material-symbols-outlined text-outline" style={{ fontSize: 56 }}>
            devices
          </span>
        )}
      </Link>

      <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
        <span className="nx-label-sm text-primary fw-bold text-uppercase">{product.brand}</span>
        <span className="nx-label-sm text-on-surface-variant d-inline-flex align-items-center gap-1">
          <span className="material-symbols-outlined text-warning" style={{ fontSize: 15 }}>
            star
          </span>
          {(product.rating ?? 4.9).toFixed(1)} ({product.reviewCount ?? 0})
        </span>
      </div>

      <Link
        to={detailUrl}
        className="text-decoration-none text-on-surface fw-bold nx-font-display nx-title-md nx-line-clamp-2 mb-2"
      >
        {product.name}
      </Link>

      {product.specs?.length ? (
        <div className="d-flex flex-wrap gap-1 mb-2">
          {product.specs.slice(0, 3).map((spec, idx) => (
            <span
              key={idx}
              className="bg-surface-low text-on-surface-variant px-2 py-1 rounded-2 nx-label-sm"
            >
              {spec}
            </span>
          ))}
        </div>
      ) : null}

      {product.promoText ? (
        <p className="nx-label-sm text-success mb-2 d-flex align-items-center gap-1">
          <span className="material-symbols-outlined" style={{ fontSize: 15 }}>
            redeem
          </span>
          <span className="text-truncate">{product.promoText}</span>
        </p>
      ) : null}

      <div className="mt-auto pt-2 border-top border-light-subtle">
        <div className="d-flex align-items-baseline justify-content-between gap-2 mb-2">
          <span className="nx-font-display nx-price-card text-primary fw-bold">
            {formatVND(product.price)}
          </span>
          {hasDiscount && product.originalPrice ? (
            <span className="nx-label-sm text-outline text-decoration-line-through">
              {formatVND(product.originalPrice)}
            </span>
          ) : null}
        </div>

        <div className="d-flex align-items-center gap-2">
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => onAddToCart(product)}
            className={`btn btn-sm flex-grow-1 rounded-3 fw-semibold d-inline-flex align-items-center justify-content-center gap-1 ${
              outOfStock ? "btn-secondary" : "btn-primary"
            }`}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
              {outOfStock ? "inventory_2" : "add_shopping_cart"}
            </span>
            {outOfStock ? "Hết hàng" : "Thêm vào giỏ"}
          </button>
          <Link
            to={detailUrl}
            className="btn btn-sm btn-outline-secondary rounded-3"
            title="Xem chi tiết"
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>
              visibility
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
};
