import React from "react";
import { formatVND } from "../../context/AppContext";
import type { OrderRecord, ProductItem } from "../../types";

interface OrderCardProps {
  order: OrderRecord;
  catalog?: ProductItem[];
  onCopyCode?: (code: string) => void;
  onCancel?: (code: string) => void;
  onTrack?: (code: string) => void;
}

function getStatusBadgeClass(status: string): string {
  const s = (status || "").toLowerCase();
  if (s.includes("hủy")) return "bg-danger-subtle text-danger";
  if (s.includes("hoàn thành") || s.includes("đã giao")) return "bg-success-subtle text-success";
  if (s.includes("đang giao")) return "bg-info-subtle text-info-emphasis";
  return "bg-warning-subtle text-warning-emphasis";
}

export const OrderCard: React.FC<OrderCardProps> = ({
  order,
  catalog = [],
  onCopyCode,
  onCancel,
  onTrack
}) => {
  const canCancel =
    Boolean(onCancel) &&
    !order.status.toLowerCase().includes("hủy") &&
    !order.status.toLowerCase().includes("đã giao") &&
    !order.status.toLowerCase().includes("hoàn thành");

  return (
    <article className="bg-surface-lowest rounded-4 p-3 p-md-4 shadow-sm border border-light-subtle">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pb-3 mb-3 border-bottom border-light-subtle">
        <div className="d-flex flex-wrap align-items-center gap-2">
          <span className="nx-font-display fw-bold text-on-surface">#{order.code}</span>
          {onCopyCode ? (
            <button
              type="button"
              onClick={() => onCopyCode(order.code)}
              className="btn btn-sm btn-light py-0 px-2 nx-label-sm"
            >
              Sao chép
            </button>
          ) : null}
          {order.date ? (
            <span className="nx-label-sm text-on-surface-variant">• {order.date}</span>
          ) : null}
        </div>
        <span className={`badge rounded-pill px-3 py-2 fw-semibold ${getStatusBadgeClass(order.status)}`}>
          {order.status}
        </span>
      </div>

      <div className="d-flex flex-column gap-2 mb-3">
        {(order.items || []).map((item, idx) => {
          const matched = catalog.find(
            (p) =>
              (item.id && String(p.id) === String(item.id)) ||
              (item.slug && p.slug === item.slug) ||
              p.name.toLowerCase() === item.name.toLowerCase()
          );
          return (
            <div
              key={`${item.name}-${idx}`}
              className="bg-surface-low rounded-3 p-2 p-sm-3 d-flex align-items-center gap-3"
            >
              <div
                className="rounded-2 bg-surface-lowest p-1 flex-shrink-0 d-flex align-items-center justify-content-center"
                style={{ width: 56, height: 56 }}
              >
                {matched?.imageUrl ? (
                  <img
                    src={matched.imageUrl}
                    alt={item.name}
                    className="w-100 h-100 nx-object-contain"
                  />
                ) : (
                  <span className="material-symbols-outlined text-outline">devices</span>
                )}
              </div>
              <div className="flex-grow-1 nx-min-w-0">
                <div className="fw-semibold text-on-surface text-truncate">{item.name}</div>
                <div className="nx-label-sm text-on-surface-variant">
                  {item.variant ? `${item.variant} • ` : ""}SL: {item.qty || 1}
                </div>
              </div>
              <div className="fw-bold text-on-surface flex-shrink-0">
                {formatVND(item.price * (item.qty || 1))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-3 border-top border-light-subtle">
        <div>
          <span className="nx-label-sm text-on-surface-variant me-2">Tổng thanh toán:</span>
          <span className="nx-font-display fw-bold text-primary fs-5">
            {formatVND(order.total)}
          </span>
        </div>
        <div className="d-flex align-items-center gap-2">
          {onTrack ? (
            <button
              type="button"
              onClick={() => onTrack(order.code)}
              className="btn btn-sm btn-outline-primary rounded-3"
            >
              Theo dõi đơn
            </button>
          ) : null}
          {canCancel && onCancel ? (
            <button
              type="button"
              onClick={() => onCancel(order.code)}
              className="btn btn-sm btn-outline-danger rounded-3"
            >
              Hủy đơn
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
};
