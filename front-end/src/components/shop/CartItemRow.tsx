import React from "react";
import { Link } from "react-router-dom";
import { formatVND } from "../../context/AppContext";
import type { CartItem, ProductItem } from "../../types";
import { buildProductDetailUrl } from "./ProductCard";

interface CartItemRowProps {
  item: CartItem;
  index: number;
  matchedProduct?: ProductItem;
  onToggleSelected: (index: number) => void;
  onUpdateQty: (index: number, delta: number) => void;
  onRemove: (index: number) => void;
}

export const CartItemRow: React.FC<CartItemRowProps> = ({
  item,
  index,
  matchedProduct,
  onToggleSelected,
  onUpdateQty,
  onRemove
}) => {
  const detailUrl = matchedProduct ? buildProductDetailUrl(matchedProduct) : null;
  const lineTotal = item.price * (item.qty || 1);

  return (
    <div className="bg-surface-lowest rounded-4 p-3 shadow-sm border border-light-subtle d-flex flex-column flex-md-row align-items-start align-items-md-center gap-3">
      <div className="d-flex align-items-center gap-3 flex-grow-1 w-100">
        <input
          type="checkbox"
          className="form-check-input m-0 flex-shrink-0"
          checked={item.selected !== false}
          onChange={() => onToggleSelected(index)}
          aria-label={`Chọn ${item.name}`}
        />

        <div
          className="rounded-3 bg-surface-low p-2 flex-shrink-0 d-flex align-items-center justify-content-center"
          style={{ width: 84, height: 84 }}
        >
          {matchedProduct?.imageUrl ? (
            <img
              src={matchedProduct.imageUrl}
              alt={item.name}
              className="w-100 h-100 nx-object-contain"
            />
          ) : (
            <span className="material-symbols-outlined text-outline" style={{ fontSize: 36 }}>
              devices
            </span>
          )}
        </div>

        <div className="flex-grow-1 nx-min-w-0">
          {matchedProduct?.brand ? (
            <span className="badge bg-primary-subtle text-primary rounded-2 mb-1">
              {matchedProduct.brand}
            </span>
          ) : null}
          {detailUrl ? (
            <Link
              to={detailUrl}
              className="d-block text-decoration-none text-on-surface fw-bold nx-font-display nx-title-md nx-line-clamp-2"
            >
              {item.name}
            </Link>
          ) : (
            <div className="text-on-surface fw-bold nx-font-display nx-title-md nx-line-clamp-2">
              {item.name}
            </div>
          )}
          {item.variant ? (
            <div className="nx-label-sm text-on-surface-variant mt-1">{item.variant}</div>
          ) : null}
          <div className="d-flex align-items-baseline gap-2 mt-1">
            <span className="fw-bold text-primary">{formatVND(item.price)}</span>
            {item.originalPrice > item.price ? (
              <span className="nx-label-sm text-outline text-decoration-line-through">
                {formatVND(item.originalPrice)}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="d-flex align-items-center justify-content-between justify-content-md-end gap-3 w-100 w-md-auto pt-2 pt-md-0 border-top border-md-0">
        <div className="input-group input-group-sm" style={{ width: 112 }}>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => onUpdateQty(index, -1)}
            aria-label="Giảm số lượng"
          >
            −
          </button>
          <span className="form-control text-center fw-semibold bg-white">{item.qty}</span>
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={() => onUpdateQty(index, 1)}
            aria-label="Tăng số lượng"
          >
            +
          </button>
        </div>

        <div className="text-end" style={{ minWidth: 120 }}>
          <div className="nx-font-display fw-bold text-on-surface">{formatVND(lineTotal)}</div>
        </div>

        <button
          type="button"
          className="btn btn-sm btn-outline-danger rounded-3"
          onClick={() => onRemove(index)}
          title="Xóa sản phẩm"
        >
          <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
            delete
          </span>
        </button>
      </div>
    </div>
  );
};
