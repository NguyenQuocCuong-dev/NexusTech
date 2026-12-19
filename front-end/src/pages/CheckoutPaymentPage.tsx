import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { TemplateMount } from "../components/common/TemplateMount";
import { MainLayout } from "../components/layout/MainLayout";
import { formatVND, useApp } from "../context/AppContext";
import { ROUTES } from "../routes/routes";
import { productApi } from "../services/api";
import paymentTemplate from "../templates/checkout-payment.html?raw";
import type { ProductItem } from "../types";

export const CheckoutPaymentPage: React.FC = () => {
  const {
    state,
    vouchers,
    cartTotals,
    applyVoucher,
    removeVoucher,
    setPaymentMethod,
    placeOrder,
    toast
  } = useApp();
  const navigate = useNavigate();

  const selectedItems = useMemo(
    () => state.cart.filter((item) => item.selected !== false),
    [state.cart]
  );

  const [catalog, setCatalog] = useState<ProductItem[]>([]);
  const [itemsSlot, setItemsSlot] = useState<HTMLElement | null>(null);
  const [voucherSlot, setVoucherSlot] = useState<HTMLElement | null>(null);
  const [ledgerRowsSlot, setLedgerRowsSlot] = useState<HTMLElement | null>(null);
  const [voucherCodeInput, setVoucherCodeInput] = useState<string>(
    state.voucher?.applied ? state.voucher.code : ""
  );

  const rootRef = useRef<HTMLElement | null>(null);
  const orderPlacedRef = useRef<boolean>(false);
  const placeOrderRef = useRef(placeOrder);
  placeOrderRef.current = placeOrder;
  const currentTotalRef = useRef<number>(cartTotals.total);
  currentTotalRef.current = cartTotals.total;
  const selectedCountRef = useRef<number>(selectedItems.length);
  selectedCountRef.current = selectedItems.length;

  useEffect(() => {
    if (!state.user) {
      toast("Vui lòng đăng nhập để tiếp tục đặt hàng!", "warning");
      navigate(`${ROUTES.LOGIN}?next=thanh-toan-bao-mat`, { replace: true });
      return;
    }
    if (!orderPlacedRef.current && selectedItems.length === 0) {
      toast("Chưa có sản phẩm nào được chọn để thanh toán.", "warning");
      navigate(ROUTES.CART, { replace: true });
    }
  }, [navigate, selectedItems.length, state.user, toast]);

  useEffect(() => {
    let cancelled = false;
    productApi
      .list()
      .then((items) => {
        if (!cancelled && Array.isArray(items)) setCatalog(items);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Keep dynamic amounts, recipient info, and item count heading synced with state
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const shipping = state.shipping;
    const vatEnabled = Boolean(shipping?.vatEnabled);
    const currentTotal = cartTotals.total;
    const formatted = formatVND(currentTotal);

    const setText = (sel: string, txt: string) => {
      const el = root.querySelector(sel);
      if (el) el.textContent = txt;
    };

    if (shipping?.fullName) setText("#pay-recipient-name", shipping.fullName);
    if (shipping?.phone) setText("#pay-recipient-phone", shipping.phone);
    if (shipping?.address) setText("#pay-recipient-address", shipping.address);

    setText("#checkout-total-price", formatted);
    setText("#exact-amount", formatted);
    setText("#submit-payment-label", `XÁC NHẬN THANH TOÁN ${formatted}`);
    setText(
      "#pay-vat-note",
      vatEnabled ? "(Đã bao gồm thuế GTGT VAT 10%)" : "(Chưa bao gồm thuế VAT)"
    );
    setText("#cod-remaining-amount", formatVND(Math.max(0, currentTotal - 2000000)));
    setText(
      "#installment-badge-monthly",
      `Từ ${formatVND(Math.round(currentTotal / 12))}/tháng`
    );

    root
      .querySelectorAll<HTMLElement>("#installmentTermsGrid .installment-term-btn")
      .forEach((btn) => {
        const m = parseInt(btn.getAttribute("data-months") || "12", 10);
        const span = btn.querySelector(".term-monthly");
        if (span) span.textContent = `${formatVND(Math.round(currentTotal / m))}/tháng`;
      });

    const itemsCardHeading = root.querySelector<HTMLElement>(
      ".nx-span-lg-4 > .bg-surface-lowest:nth-of-type(2) h4"
    );
    if (itemsCardHeading) {
      itemsCardHeading.innerHTML = `<span class="material-symbols-outlined nx-icon-20 text-primary">devices</span> Thiết bị thanh toán (${cartTotals.selectedCount})`;
    }

    const rewardPoints = Math.floor(currentTotal / 100000);
    const rewardEl = root.querySelector<HTMLElement>(
      ".nx-span-lg-4 > .bg-surface-lowest:nth-of-type(3) .bg-surface-low .fw-bold:last-child"
    );
    if (rewardEl) {
      rewardEl.textContent = `+${rewardPoints.toLocaleString("vi-VN")} điểm NEXUS Rewards`;
    }
  }, [cartTotals, state.shipping, itemsSlot]);

  const onMount = useCallback(
    (root: HTMLElement) => {
      rootRef.current = root;

      // Replace static product rows in Items Summary card with a portal slot
      const itemsCard = root.querySelector<HTMLElement>(
        ".nx-span-lg-4 > .bg-surface-lowest:nth-of-type(2)"
      );
      if (itemsCard) {
        const staticRows = Array.from(
          itemsCard.querySelectorAll<HTMLElement>(":scope > .d-flex.align-items-start.gap-3.py-1")
        );
        if (staticRows.length > 0) {
          const slot = document.createElement("div");
          slot.id = "nx-payment-items-slot";
          itemsCard.insertBefore(slot, staticRows[0]);
          staticRows.forEach((row) => row.remove());
          setItemsSlot(slot);
        }
      }

      // Insert Voucher Apply/Remove portal slot right above pricing rows in Final Payment Ledger
      const ledgerCard = root.querySelector<HTMLElement>(
        ".nx-span-lg-4 > .bg-surface-lowest:nth-of-type(3)"
      );
      const ledgerRows = ledgerCard?.querySelector<HTMLElement>(
        ":scope > .nx-space-y-1.nx-body-sm"
      );
      if (ledgerCard && ledgerRows) {
        const vSlot = document.createElement("div");
        vSlot.id = "nx-payment-voucher-slot";
        vSlot.className = "pb-2 border-bottom border-surface";
        ledgerCard.insertBefore(vSlot, ledgerRows);
        setVoucherSlot(vSlot);

        ledgerRows.innerHTML = "";
        setLedgerRowsSlot(ledgerRows);
      }

      const win = window as unknown as Record<string, unknown>;

      win.selectPaymentMethod = (methodKey: string) => {
        const panels = ["vietqr", "credit-card", "wallets", "installment", "cod"];
        panels.forEach((key) => {
          const panelEl = root.querySelector<HTMLElement>(`#panel-${key}`);
          const radioEl = root.querySelector<HTMLInputElement>(
            `#method-${key === "credit-card" ? "card" : key}`
          );
          const parentItem = panelEl?.closest(".payment-method-item");
          if (key === methodKey) {
            panelEl?.classList.remove("d-none");
            if (radioEl) radioEl.checked = true;
            parentItem?.classList.add("active");
          } else {
            panelEl?.classList.add("d-none");
            parentItem?.classList.remove("active");
          }
        });
        setPaymentMethod(methodKey);
      };

      const copyText = (text: string, label: string) => {
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(text).catch(() => {});
        }
        toast(`Đã sao chép ${label}: ${text}`, "success");
      };
      win.copyToClipboard = copyText;

      root.querySelector("#copy-exact-amount-btn")?.addEventListener("click", () => {
        copyText(String(currentTotalRef.current), "Số tiền thanh toán");
      });

      const cardNumInput = root.querySelector<HTMLInputElement>("#cardNumberInput");
      const cardHolderInput = root.querySelector<HTMLInputElement>("#cardHolderInput");
      const cardExpiryInput = root.querySelector<HTMLInputElement>("#cardExpiryInput");
      const previewNum = root.querySelector("#card-preview-number");
      const previewHolder = root.querySelector("#card-preview-holder");
      const previewExpiry = root.querySelector("#card-preview-expiry");

      cardNumInput?.addEventListener("input", () => {
        const digits = cardNumInput.value.replace(/\D/g, "").slice(0, 16);
        cardNumInput.value = digits.replace(/(.{4})/g, "$1 ").trim();
        if (previewNum) {
          previewNum.textContent = `${digits.slice(0, 4) || "••••"} •••• •••• ${
            digits.slice(-4) || "••••"
          }`;
        }
      });
      cardHolderInput?.addEventListener("input", () => {
        if (previewHolder) {
          previewHolder.textContent = (
            cardHolderInput.value.trim() || "TEN CHU THE"
          ).toUpperCase();
        }
      });
      cardExpiryInput?.addEventListener("input", () => {
        if (previewExpiry) previewExpiry.textContent = cardExpiryInput.value.trim() || "MM/YY";
      });

      const walletBtns = root.querySelectorAll<HTMLElement>("#walletOptionsGrid .wallet-option-btn");
      walletBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          walletBtns.forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          toast(`Đã chọn thanh toán qua ${btn.getAttribute("data-wallet") || "Ví điện tử"}`, "info");
        });
      });

      const termBtns = root.querySelectorAll<HTMLElement>(
        "#installmentTermsGrid .installment-term-btn"
      );
      termBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          termBtns.forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          toast(`Đã chọn trả góp 0% kỳ hạn ${btn.getAttribute("data-months")} tháng`, "info");
        });
      });

      let duration = 14 * 60 + 59;
      const timerDisplay = root.querySelector("#countdown-timer");
      const interval = window.setInterval(() => {
        if (!timerDisplay) return;
        const minutes = Math.floor(duration / 60);
        const seconds = duration % 60;
        timerDisplay.textContent = `${minutes < 10 ? "0" : ""}${minutes}:${
          seconds < 10 ? "0" : ""
        }${seconds}`;
        if (--duration < 0) {
          window.clearInterval(interval);
          timerDisplay.textContent = "00:00 (Hết hạn)";
        }
      }, 1000);

      // Capture-phase click handler so placeOrder() runs BEFORE TemplateMount's [data-path] navigation
      const onActionCapture = (e: Event) => {
        const target = (e.target as HTMLElement | null)?.closest<HTMLElement>("main button, main a");
        if (!target) return;
        const lower = (target.textContent || "").trim().toLowerCase();
        if (
          target.id === "btn-submit-payment" ||
          lower.includes("hoàn tất") ||
          lower.includes("xác nhận thanh toán") ||
          lower.includes("xác nhận đặt hàng") ||
          lower.includes("đặt hàng ngay") ||
          lower.includes("thanh toán ngay")
        ) {
          e.preventDefault();
          e.stopImmediatePropagation();
          if (selectedCountRef.current === 0) {
            toast("Không có sản phẩm nào được chọn để đặt hàng.", "warning");
            navigate(ROUTES.CART);
            return;
          }
          orderPlacedRef.current = true;
          const order = placeOrderRef.current();
          toast(`Đặt hàng thành công! Mã đơn: #${order.code}`, "success");
          navigate(ROUTES.ORDER_SUCCESS);
        } else if (
          lower.includes("quay lại") ||
          lower.includes("bước 02") ||
          lower.includes("thay đổi địa chỉ")
        ) {
          e.preventDefault();
          e.stopImmediatePropagation();
          navigate(ROUTES.CHECKOUT_SHIPPING);
        }
      };

      root.addEventListener("click", onActionCapture, true);

      return () => {
        root.removeEventListener("click", onActionCapture, true);
        window.clearInterval(interval);
        rootRef.current = null;
        setItemsSlot(null);
        setVoucherSlot(null);
        setLedgerRowsSlot(null);
        delete win.selectPaymentMethod;
        delete win.copyToClipboard;
      };
    },
    [navigate, placeOrder, setPaymentMethod, toast]
  );

  if (!state.user) return null;

  const renderSelectedItems = () =>
    selectedItems.map((item, idx) => {
      const matched = catalog.find(
        (p) => String(p.id) === String(item.id) || p.slug === String(item.id)
      );
      const specs = item.variant
        ? item.variant
            .split("•")
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 2)
        : [];
      return (
        <div
          key={`${item.id}-${idx}`}
          className={`d-flex align-items-start gap-3 py-1 ${
            idx > 0 ? "border-top border-surface pt-2" : ""
          }`}
        >
          {matched?.imageUrl ? (
            <img
              alt={item.name}
              className="nx-box-12 nx-object-contain rounded-3 bg-surface-low p-1 flex-shrink-0"
              src={matched.imageUrl}
            />
          ) : (
            <div className="nx-box-12 rounded-3 bg-surface-low d-flex align-items-center justify-content-center flex-shrink-0">
              <span className="material-symbols-outlined text-outline nx-icon-20">devices</span>
            </div>
          )}
          <div className="flex-grow-1 nx-min-w-0">
            <h5 className="nx-font-display nx-body-sm text-on-surface fw-bold text-truncate mb-1">
              {item.name}
            </h5>
            {specs.length > 0 ? (
              <div className="d-flex align-items-center gap-1 text-outline flex-wrap">
                {specs.map((sp, sIdx) => (
                  <span key={sIdx} className="bg-surface-low px-2 py-1 rounded-2 nx-label-sm">
                    {sp}
                  </span>
                ))}
              </div>
            ) : null}
            <div className="d-flex align-items-center justify-content-between mt-1">
              <span className="nx-label-sm text-outline">
                SL: {String(item.qty || 1).padStart(2, "0")}
              </span>
              <span className="nx-font-display nx-body-md fw-bold text-on-surface">
                {formatVND(item.price * (item.qty || 1))}
              </span>
            </div>
          </div>
        </div>
      );
    });

  const vatEnabled = Boolean(state.shipping?.vatEnabled);

  const renderLedgerRows = () => (
    <>
      <div className="d-flex align-items-center justify-content-between">
        <span>Tổng tiền hàng ({cartTotals.selectedCount} món)</span>
        <span className="fw-medium text-on-surface">{formatVND(cartTotals.listTotal)}</span>
      </div>
      {cartTotals.directDiscount > 0 ? (
        <div className="d-flex align-items-center justify-content-between text-secondary">
          <span className="d-flex align-items-center gap-1">
            <span className="material-symbols-outlined nx-icon-16">sell</span>
            Ưu đãi trực tiếp
          </span>
          <span className="fw-bold">-{formatVND(cartTotals.directDiscount)}</span>
        </div>
      ) : null}
      {cartTotals.discount > 0 ? (
        <div className="d-flex align-items-center justify-content-between text-secondary">
          <span className="d-flex align-items-center gap-1">
            <span className="material-symbols-outlined nx-icon-16">confirmation_number</span>
            Voucher {state.voucher.code}
          </span>
          <span className="fw-bold">-{formatVND(cartTotals.discount)}</span>
        </div>
      ) : null}
      <div className="d-flex align-items-center justify-content-between">
        <span>Phí vận chuyển Express 2H</span>
        <span className="text-primary fw-bold">
          {cartTotals.shippingFee > 0 ? formatVND(cartTotals.shippingFee) : "MIỄN PHÍ"}
        </span>
      </div>
      <div className="d-flex align-items-center justify-content-between" id="pay-vat-row">
        <span>Thuế GTGT (VAT 10%)</span>
        <span
          className={`fw-semibold ${vatEnabled ? "text-on-surface" : "text-outline"}`}
          id="pay-vat-amount"
        >
          {vatEnabled ? `+${formatVND(cartTotals.vatFee)}` : "0₫ (Không xuất VAT)"}
        </span>
      </div>
    </>
  );

  const handleApplyCheckoutVoucher = useCallback(
    (codeOverride?: string) => {
      const code = (codeOverride ?? voucherCodeInput).trim();
      if (!code) {
        toast("Vui lòng nhập mã giảm giá để áp dụng.", "warning");
        return;
      }
      const res = applyVoucher(code);
      if (res.ok) {
        setVoucherCodeInput(res.code || code.toUpperCase());
        toast(`Đã áp dụng mã ${res.code} (-${formatVND(res.discount)})`, "success");
      } else {
        toast(res.message || "Mã giảm giá không hợp lệ.", "warning");
      }
    },
    [applyVoucher, toast, voucherCodeInput]
  );

  const renderVoucherBox = () => {
    const activeVouchers = vouchers.filter((v) => v.active);

    return (
      <div className="d-flex flex-column gap-2">
        <div className="nx-label-md text-on-surface fw-bold d-flex align-items-center gap-1">
          <span className="material-symbols-outlined text-secondary nx-icon-18">
            confirmation_number
          </span>
          <span>Áp dụng mã giảm giá (Voucher)</span>
        </div>
        <div className="d-flex align-items-center gap-2">
          <input
            type="text"
            className="w-100 px-3 py-2 bg-surface-low text-uppercase text-primary fw-bold rounded-3 border-0 nx-body-sm"
            placeholder="Nhập mã giảm giá..."
            value={voucherCodeInput}
            onChange={(e) => setVoucherCodeInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleApplyCheckoutVoucher();
              }
            }}
          />
          <button
            type="button"
            className="bg-primary text-on-primary nx-label-sm fw-bold px-3 py-2 rounded-3 flex-shrink-0 border-0 shadow-sm"
            onClick={() => handleApplyCheckoutVoucher()}
          >
            Áp dụng
          </button>
        </div>

        {state.voucher?.applied ? (
          <div className="p-2 px-3 rounded-3 bg-primary-fixed-soft d-flex align-items-center justify-content-between gap-2 nx-fs-xs">
            <div className="d-flex align-items-center gap-2">
              <span className="material-symbols-outlined text-primary nx-icon-18">verified</span>
              <div>
                <span className="fw-bold text-primary">{state.voucher.code}</span>
                <span className="text-on-surface-variant ms-1">
                  (-{formatVND(state.voucher.discount)})
                </span>
              </div>
            </div>
            <button
              type="button"
              className="text-danger fw-bold nx-hover-underline border-0 bg-transparent flex-shrink-0"
              onClick={() => {
                removeVoucher();
                toast("Đã gỡ mã giảm giá khỏi đơn thanh toán", "info");
              }}
            >
              Bỏ
            </button>
          </div>
        ) : activeVouchers.length > 0 ? (
          <div className="d-flex flex-wrap gap-1">
            {activeVouchers.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => handleApplyCheckoutVoucher(v.code)}
                className="px-2 py-1 rounded-pill bg-surface-low nx-hover-bg-high text-primary nx-label-sm fw-semibold border border-outline-variant nx-transition"
              >
                {v.code} (-{Math.round(v.discountAmount / 1000)}k)
              </button>
            ))}
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <MainLayout title="Thanh Toán Bảo Mật (Bước 03) | NEXUS TECH" headerVariant="compact">
      <TemplateMount html={paymentTemplate} onMount={onMount} />
      {itemsSlot ? createPortal(renderSelectedItems(), itemsSlot) : null}
      {voucherSlot ? createPortal(renderVoucherBox(), voucherSlot) : null}
      {ledgerRowsSlot ? createPortal(renderLedgerRows(), ledgerRowsSlot) : null}
    </MainLayout>
  );
};
