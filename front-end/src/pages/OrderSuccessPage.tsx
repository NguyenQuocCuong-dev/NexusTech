import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MainLayout } from "../components/layout/MainLayout";
import { OrderCard } from "../components/shop/OrderCard";
import { formatVND, useApp } from "../context/AppContext";
import { useProductsQuery } from "../hooks/useQueries";
import { ROUTES } from "../routes/routes";

const METHOD_LABELS: Record<string, { badge: string; short: string }> = {
  vietqr: { badge: "Đã thanh toán qua VietQR Pro", short: "VietQR Pro (Đã thanh toán)" },
  "credit-card": { badge: "Đã thanh toán qua Thẻ Quốc Tế", short: "Thẻ Quốc Tế (Đã thanh toán)" },
  wallets: { badge: "Đã thanh toán qua Ví Điện Tử", short: "Ví Điện Tử (Đã thanh toán)" },
  installment: { badge: "Đã duyệt Trả Góp 0%", short: "Trả Góp 0% (Đã duyệt)" },
  cod: { badge: "COD Kèm Đặt Cọc 2.000.000₫", short: "COD (Đã cọc 2.000.000₫)" }
};

export const OrderSuccessPage: React.FC = () => {
  const { state, toast } = useApp();
  const navigate = useNavigate();
  const { data: catalog = [] } = useProductsQuery();

  const [copied, setCopied] = useState(false);

  const order = state.lastOrder || state.orders[0];
  const orderItems = useMemo(() => order?.items || [], [order]);
  const totalQty = useMemo(
    () => orderItems.reduce((sum, item) => sum + (item.qty || 1), 0),
    [orderItems]
  );

  const itemsSubtotal = useMemo(
    () => orderItems.reduce((sum, item) => sum + item.price * (item.qty || 1), 0),
    [orderItems]
  );
  const subtotal = order?.subtotal ?? itemsSubtotal;
  const shipping = order?.shipping || state.shipping;
  const shippingFee = order?.shippingFee ?? 0;
  const vatFee = order?.vatFee ?? (shipping?.vatEnabled ? shipping?.vatFee ?? 0 : 0);
  const voucherCode = order?.voucherCode;
  const voucherDiscount =
    order?.voucherDiscount ??
    Math.max(0, subtotal + shippingFee + vatFee - (order?.total ?? subtotal + shippingFee + vatFee));
  const grandTotal = order?.total ?? Math.max(0, subtotal - voucherDiscount + shippingFee + vatFee);
  const rewardPoints = Math.floor(grandTotal / 100000);

  const methodKey = order?.paymentMethod || state.paymentMethod;
  const methodInfo = METHOD_LABELS[methodKey] || METHOD_LABELS.vietqr;

  const handleCopyCode = (code: string) => {
    const formatted = `#${code}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(formatted).catch(() => {});
    }
    setCopied(true);
    toast(`Đã sao chép mã đơn hàng ${formatted}`, "success");
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <MainLayout title="Xác Nhận Đặt Hàng Thành Công | NEXUS TECH">
      <main className="container py-4 py-lg-5">
        <div className="bg-surface-lowest rounded-4 p-4 p-lg-5 shadow-sm border border-light-subtle text-center mb-4">
          <div
            className="rounded-circle bg-success-subtle text-success d-inline-flex align-items-center justify-content-center mb-3"
            style={{ width: 68, height: 68 }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 38 }}>
              check_circle
            </span>
          </div>
          <h1 className="nx-font-display fs-3 fw-bold text-on-surface mb-2">
            Đặt hàng thành công!
          </h1>
          <p className="nx-body-sm text-on-surface-variant mb-3">
            Cảm ơn bạn đã tin tưởng NEXUS TECH. Đơn hàng của bạn đang được xử lý.
          </p>
          {order ? (
            <div className="d-inline-flex flex-wrap align-items-center justify-content-center gap-2">
              <span className="badge bg-primary-subtle text-primary fs-6 px-3 py-2">
                #{order.code}
              </span>
              <button
                type="button"
                onClick={() => handleCopyCode(order.code)}
                className="btn btn-sm btn-outline-secondary rounded-3"
              >
                {copied ? "Đã sao chép!" : "Sao chép mã"}
              </button>
              <span className="badge bg-success-subtle text-success px-3 py-2">
                {methodInfo.badge}
              </span>
            </div>
          ) : null}
        </div>

        {order ? (
          <div className="row g-4">
            <div className="col-12 col-lg-8">
              <OrderCard
                order={order}
                catalog={catalog}
                onCopyCode={handleCopyCode}
                onTrack={() => navigate(ROUTES.ORDER_TRACKING)}
              />
            </div>

            <div className="col-12 col-lg-4 d-flex flex-column gap-3">
              <section className="bg-surface-lowest rounded-4 p-4 shadow-sm border border-light-subtle">
                <h2 className="nx-font-display nx-title-md mb-3">Thông tin nhận hàng</h2>
                <div className="nx-body-sm d-flex flex-column gap-1">
                  <div className="fw-bold text-on-surface">{shipping?.fullName || "Khách hàng NEXUS"}</div>
                  <div className="text-on-surface-variant">{shipping?.phone || "—"}</div>
                  <div className="text-on-surface-variant">{shipping?.address || "—"}</div>
                  <div className="pt-2 mt-2 border-top border-light-subtle">
                    <span className="text-on-surface-variant">Thanh toán: </span>
                    <span className="fw-semibold">{methodInfo.short}</span>
                  </div>
                </div>
              </section>

              <section className="bg-surface-lowest rounded-4 p-4 shadow-sm border border-light-subtle">
                <h2 className="nx-font-display nx-title-md mb-3">Chi tiết thanh toán</h2>
                <div className="d-flex flex-column gap-2 nx-body-sm">
                  <div className="d-flex justify-content-between">
                    <span className="text-on-surface-variant">Tạm tính ({totalQty} sản phẩm)</span>
                    <span className="fw-medium">{formatVND(subtotal)}</span>
                  </div>
                  {voucherDiscount > 0 ? (
                    <div className="d-flex justify-content-between text-success fw-semibold">
                      <span>Voucher{voucherCode ? ` (${voucherCode})` : ""}</span>
                      <span>-{formatVND(voucherDiscount)}</span>
                    </div>
                  ) : null}
                  <div className="d-flex justify-content-between">
                    <span className="text-on-surface-variant">Phí vận chuyển</span>
                    <span className="text-primary fw-semibold">
                      {shippingFee > 0 ? formatVND(shippingFee) : "Miễn phí"}
                    </span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-on-surface-variant">Thuế GTGT (VAT 10%)</span>
                    <span className="fw-medium">
                      {vatFee > 0 ? `+${formatVND(vatFee)}` : "0₫"}
                    </span>
                  </div>
                  <div className="d-flex justify-content-between align-items-baseline pt-2 mt-2 border-top border-light-subtle">
                    <span className="fw-bold">Tổng cộng</span>
                    <span className="nx-font-display fs-5 fw-bold text-primary">
                      {formatVND(grandTotal)}
                    </span>
                  </div>
                </div>

                <div className="alert alert-primary mt-3 mb-0 py-2 px-3 nx-label-sm">
                  +{rewardPoints.toLocaleString("vi-VN")} điểm NEXUS Rewards sẽ được cộng sau khi hoàn tất giao hàng.
                </div>
              </section>

              <div className="d-flex gap-2">
                <Link to={ROUTES.ORDER_TRACKING} className="btn btn-primary flex-grow-1 rounded-3">
                  Theo dõi đơn hàng
                </Link>
                <Link to={ROUTES.HOME} className="btn btn-outline-secondary rounded-3">
                  Trang chủ
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <Link to={ROUTES.HOME} className="btn btn-primary rounded-3">
              Về trang chủ
            </Link>
          </div>
        )}
      </main>
    </MainLayout>
  );
};
