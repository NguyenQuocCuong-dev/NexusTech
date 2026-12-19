import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { TemplateMount } from "../components/common/TemplateMount";
import { MainLayout } from "../components/layout/MainLayout";
import { formatVND, useApp } from "../context/AppContext";
import { ROUTES } from "../routes/routes";
import { productApi } from "../services/api";
import shippingTemplate from "../templates/checkout-shipping.html?raw";
import type { ProductItem } from "../types";

export const CheckoutShippingPage: React.FC = () => {
  const { state, cartTotals, saveShipping, toast } = useApp();
  const navigate = useNavigate();

  const selectedItems = useMemo(
    () => state.cart.filter((item) => item.selected !== false),
    [state.cart]
  );

  const [catalog, setCatalog] = useState<ProductItem[]>([]);
  const [itemsSlot, setItemsSlot] = useState<HTMLElement | null>(null);
  const [ledgerSlot, setLedgerSlot] = useState<HTMLElement | null>(null);
  const [savedAddrSlot, setSavedAddrSlot] = useState<HTMLElement | null>(null);
  const [selectedAddrId, setSelectedAddrId] = useState<string | null>(null);
  const [vatEnabled, setVatEnabled] = useState<boolean>(Boolean(state.shipping?.vatEnabled));

  const rootRef = useRef<HTMLElement | null>(null);
  const vatEnabledRef = useRef<boolean>(vatEnabled);
  vatEnabledRef.current = vatEnabled;

  const baseAfterDiscount = Math.max(
    0,
    cartTotals.subtotal - cartTotals.discount + cartTotals.shippingFee
  );
  const vatFee = vatEnabled ? Math.round(baseAfterDiscount * 0.1) : 0;
  const grandTotal = baseAfterDiscount + vatFee;
  const totalSavings = cartTotals.directDiscount + cartTotals.discount;

  const baseAfterDiscountRef = useRef<number>(baseAfterDiscount);
  baseAfterDiscountRef.current = baseAfterDiscount;

  const selectedCountRef = useRef<number>(selectedItems.length);
  selectedCountRef.current = selectedItems.length;

  useEffect(() => {
    if (!state.user) {
      toast("Vui lòng đăng nhập để tiếp tục đặt hàng!", "warning");
      navigate(`${ROUTES.LOGIN}?next=dia-chi-giao-hang`, { replace: true });
      return;
    }
    if (selectedItems.length === 0) {
      toast("Chưa có sản phẩm nào được chọn trong giỏ hàng.", "warning");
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

  // Update order item count heading in sidebar & prefill shipping form from real DB address / user profile
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const heading = root.querySelector<HTMLElement>(
      ".nx-span-lg-4 .bg-surface-lowest h3"
    );
    if (heading) {
      heading.textContent = `Đơn hàng (${cartTotals.selectedCount} sản phẩm)`;
    }

    const defaultAddr =
      state.addresses.find((a) => a.isDefault) || state.addresses[0] || null;
    const nameEl = root.querySelector<HTMLInputElement>("#shipFullName");
    const phoneEl = root.querySelector<HTMLInputElement>("#shipPhone");
    const streetEl = root.querySelector<HTMLInputElement>("#shipStreet");

    if (nameEl) {
      nameEl.value = defaultAddr?.name || state.shipping?.fullName || state.user?.name || "";
    }
    if (phoneEl) {
      phoneEl.value = defaultAddr?.phone || state.shipping?.phone || state.user?.phone || "";
    }
    if (streetEl) {
      streetEl.value = defaultAddr?.address || state.shipping?.address || "";
    }
    if (defaultAddr && !selectedAddrId) {
      setSelectedAddrId(defaultAddr.id);
    }
  }, [
    cartTotals.selectedCount,
    itemsSlot,
    selectedAddrId,
    state.addresses,
    state.shipping?.address,
    state.shipping?.fullName,
    state.shipping?.phone,
    state.user?.name,
    state.user?.phone
  ]);

  const onMount = useCallback(
    (root: HTMLElement) => {
      rootRef.current = root;

      // Replace static product rows in right-column Cart Overview Card with a portal slot
      const summaryCard = root.querySelector<HTMLElement>(
        ".nx-span-lg-4 .bg-surface-lowest.p-3.p-md-4.rounded-4.shadow-sm"
      );
      if (summaryCard) {
        const staticItems = Array.from(
          summaryCard.querySelectorAll<HTMLElement>(":scope > .py-2.d-flex.gap-3")
        );
        if (staticItems.length > 0) {
          const itemsContainer = document.createElement("div");
          itemsContainer.id = "nx-shipping-items-slot";
          summaryCard.insertBefore(itemsContainer, staticItems[0]);
          staticItems.forEach((el) => el.remove());
          setItemsSlot(itemsContainer);
        }

        const ledgerEl = summaryCard.querySelector<HTMLElement>(
          ":scope > .mt-3.pt-3.nx-space-y-2.bg-surface-lowest"
        );
        if (ledgerEl) {
          ledgerEl.innerHTML = "";
          setLedgerSlot(ledgerEl);
        }
      }

      const fulfillmentBtns = root.querySelectorAll<HTMLElement>(
        "#fulfillmentTabs [data-fulfillment]"
      );
      fulfillmentBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          fulfillmentBtns.forEach((b) => {
            b.classList.remove("active");
            const icon = b.querySelector(".fulfillment-radio");
            if (icon) {
              icon.textContent = "radio_button_unchecked";
              icon.classList.remove("text-primary");
              icon.classList.add("text-outline");
            }
          });
          btn.classList.add("active");
          const activeIcon = btn.querySelector(".fulfillment-radio");
          if (activeIcon) {
            activeIcon.textContent = "radio_button_checked";
            activeIcon.classList.remove("text-outline");
            activeIcon.classList.add("text-primary");
          }
          const mode = btn.getAttribute("data-fulfillment");
          toast(
            mode === "showroom"
              ? "Đã chọn Nhận tại Showroom NEXUS — Giữ máy miễn phí 48 giờ"
              : "Đã chọn Giao hàng tận nơi — Miễn phí giao hỏa tốc 2H",
            "info"
          );
        });
      });

      // Replace static demo saved addresses grid with a portal slot for real DB addresses
      const savedGrid = root.querySelector<HTMLElement>("#savedAddressesGrid");
      if (savedGrid) {
        savedGrid.innerHTML = "";
        setSavedAddrSlot(savedGrid);
      }

      root.querySelectorAll<HTMLInputElement>('main input[type="radio"]').forEach((radio) => {
        radio.addEventListener("change", () => {
          if (radio.name) {
            root.querySelectorAll<HTMLInputElement>(`input[name="${radio.name}"]`).forEach((r) => {
              r.closest(".nx-option-card, label")?.classList.remove("active");
            });
          }
          radio.closest(".nx-option-card, label")?.classList.add("active");
        });
      });

      const vatToggle = root.querySelector<HTMLInputElement>("#vatToggle");
      const vatFields = root.querySelector<HTMLElement>("#vatFields");
      if (vatToggle) {
        vatToggle.checked = vatEnabledRef.current;
        vatFields?.classList.toggle("d-none", !vatToggle.checked);
        vatToggle.addEventListener("change", () => {
          const checked = Boolean(vatToggle.checked);
          setVatEnabled(checked);
          vatFields?.classList.toggle("d-none", !checked);
          toast(
            checked
              ? "Đã bật xuất hóa đơn VAT (+10% thuế GTGT)"
              : "Đã tắt xuất hóa đơn VAT — đã cập nhật tổng thanh toán",
            "info"
          );
        });
      }

      // Use capture phase so we intercept [data-path="thanh-toan-bao-mat"] before TemplateMount
      const onProceedCapture = (e: Event) => {
        const target = (e.target as HTMLElement | null)?.closest<HTMLElement>("main button, main a");
        if (!target) return;
        const lower = (target.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
        if (
          lower.includes("tiếp tục đến bước thanh toán") ||
          lower.includes("tiếp tục thanh toán") ||
          lower.includes("tiếp tục đến thanh toán") ||
          lower.includes("chọn phương thức thanh toán") ||
          lower.includes("bước 03") ||
          lower.includes("xác nhận & tiếp tục")
        ) {
          e.preventDefault();
          e.stopImmediatePropagation();

          if (selectedCountRef.current === 0) {
            toast("Vui lòng chọn ít nhất 1 sản phẩm trong giỏ hàng.", "warning");
            navigate(ROUTES.CART);
            return;
          }

          const fullName = root.querySelector<HTMLInputElement>("#shipFullName")?.value.trim() || "";
          const phone = root.querySelector<HTMLInputElement>("#shipPhone")?.value.trim() || "";
          const street = root.querySelector<HTMLInputElement>("#shipStreet")?.value.trim() || "";
          const city = root.querySelector<HTMLSelectElement>("#shipCity")?.value || "";
          const district = root.querySelector<HTMLSelectElement>("#shipDistrict")?.value || "";
          const ward = root.querySelector<HTMLSelectElement>("#shipWard")?.value || "";

          if (!fullName || !phone || !street) {
            toast("Vui lòng nhập đầy đủ Họ tên, Số điện thoại và Địa chỉ cụ thể.", "warning");
            root.querySelector("#newAddressForm")?.scrollIntoView({ behavior: "smooth" });
            return;
          }

          const isVatOn = Boolean(vatToggle?.checked);
          const computedVatFee = isVatOn ? Math.round(baseAfterDiscountRef.current * 0.1) : 0;

          saveShipping({
            fullName,
            phone,
            address: `${street}, ${ward}, ${district}, ${city}`,
            vatEnabled: isVatOn,
            vatFee: computedVatFee
          });
          navigate(ROUTES.CHECKOUT_PAYMENT);
        } else if (lower.includes("quay lại") || lower.includes("bước 01")) {
          e.preventDefault();
          e.stopImmediatePropagation();
          navigate(ROUTES.CART);
        }
      };

      root.addEventListener("click", onProceedCapture, true);

      return () => {
        root.removeEventListener("click", onProceedCapture, true);
        rootRef.current = null;
        setItemsSlot(null);
        setLedgerSlot(null);
        setSavedAddrSlot(null);
      };
    },
    [navigate, saveShipping, toast]
  );

  if (!state.user) return null;

  const renderSelectedItems = () =>
    selectedItems.map((item, idx) => {
      const matched = catalog.find(
        (p) => String(p.id) === String(item.id) || p.slug === String(item.id)
      );
      return (
        <div
          key={`${item.id}-${idx}`}
          className={`py-2 d-flex gap-3 ${idx > 0 ? "border-top border-surface" : ""}`}
        >
          <div className="nx-box-16 rounded-4 bg-surface-low p-1 flex-shrink-0 d-flex align-items-center justify-content-center">
            {matched?.imageUrl ? (
              <img
                alt={item.name}
                className="w-100 h-100 nx-object-contain rounded-3"
                src={matched.imageUrl}
              />
            ) : (
              <span className="material-symbols-outlined text-outline nx-icon-24">devices</span>
            )}
          </div>
          <div className="flex-grow-1 nx-min-w-0">
            <h4 className="nx-font-display nx-title-md fw-bold text-on-surface text-truncate mb-0">
              {item.name}
            </h4>
            {item.variant ? (
              <p className="nx-body-sm text-outline text-truncate mb-0">{item.variant}</p>
            ) : null}
            <div className="d-flex align-items-center justify-content-between mt-1">
              <span className="nx-label-md text-on-surface-variant">
                SL: <strong className="text-on-surface">{item.qty || 1}</strong>
              </span>
              <span className="nx-font-display nx-price-card text-primary fw-bold">
                {formatVND(item.price * (item.qty || 1))}
              </span>
            </div>
          </div>
        </div>
      );
    });

  const renderLedger = () => (
    <>
      <div className="d-flex align-items-center justify-content-between nx-body-md text-on-surface-variant">
        <span>Tổng tiền hàng ({cartTotals.selectedCount} món):</span>
        <span className="fw-semibold text-on-surface">{formatVND(cartTotals.listTotal)}</span>
      </div>
      {cartTotals.directDiscount > 0 ? (
        <div className="d-flex align-items-center justify-content-between nx-body-md text-secondary">
          <span className="d-flex align-items-center gap-1">
            <span className="material-symbols-outlined nx-icon-16">local_offer</span>
            Giảm giá trực tiếp:
          </span>
          <span className="fw-semibold">-{formatVND(cartTotals.directDiscount)}</span>
        </div>
      ) : null}
      {cartTotals.discount > 0 ? (
        <div className="d-flex align-items-center justify-content-between nx-body-md text-secondary">
          <span className="d-flex align-items-center gap-1">
            <span className="material-symbols-outlined nx-icon-16">confirmation_number</span>
            Voucher {state.voucher.code}:
          </span>
          <span className="fw-semibold">-{formatVND(cartTotals.discount)}</span>
        </div>
      ) : null}
      <div className="d-flex align-items-center justify-content-between nx-body-md text-on-surface-variant">
        <span>Phí giao hàng NEXUS Express:</span>
        <span className="fw-bold text-primary">
          {cartTotals.shippingFee > 0 ? formatVND(cartTotals.shippingFee) : "MIỄN PHÍ"}
        </span>
      </div>
      <div
        className="d-flex align-items-center justify-content-between nx-body-md text-on-surface-variant"
        id="shipVatRow"
      >
        <span>Thuế giá trị gia tăng (VAT 10%):</span>
        <span
          className={`fw-semibold ${vatEnabled ? "text-on-surface" : "text-outline"}`}
          id="shipVatAmount"
        >
          {vatEnabled ? `+${formatVND(vatFee)}` : "0₫ (Không xuất VAT)"}
        </span>
      </div>
      <div className="pt-3 border-top border-surface bg-surface-lowest d-flex align-items-end justify-content-between">
        <div>
          <span className="nx-font-display nx-title-md fw-bold text-on-surface d-block">
            Tổng thanh toán:
          </span>
          <span className="nx-label-sm text-outline" id="shipVatNote">
            {vatEnabled ? "(Đã bao gồm thuế VAT 10%)" : "(Chưa bao gồm thuế VAT)"}
          </span>
        </div>
        <div className="text-end">
          <span
            className="nx-font-display nx-price-hero fw-bolder d-block"
            id="shipTotalAmount"
            style={{ color: "#ea580c" }}
          >
            {formatVND(grandTotal)}
          </span>
          {totalSavings > 0 ? (
            <span className="nx-label-sm text-secondary fw-bold">
              Tiết kiệm: {formatVND(totalSavings)}
            </span>
          ) : null}
        </div>
      </div>
    </>
  );

  const renderSavedAddresses = () => {
    if (state.addresses.length === 0) {
      return (
        <div
          className="p-3 rounded-4 bg-surface-low text-on-surface-variant nx-body-sm"
          style={{ gridColumn: "1 / -1" }}
        >
          Chưa có địa chỉ đã lưu trong Sổ địa chỉ. Vui lòng nhập thông tin người nhận bên dưới.
        </div>
      );
    }

    return state.addresses.map((addr) => {
      const isActive = selectedAddrId === addr.id;
      return (
        <div
          key={addr.id}
          onClick={() => {
            setSelectedAddrId(addr.id);
            const root = rootRef.current;
            if (root) {
              const nameEl = root.querySelector<HTMLInputElement>("#shipFullName");
              const phoneEl = root.querySelector<HTMLInputElement>("#shipPhone");
              const streetEl = root.querySelector<HTMLInputElement>("#shipStreet");
              if (nameEl) nameEl.value = addr.name;
              if (phoneEl) phoneEl.value = addr.phone;
              if (streetEl) streetEl.value = addr.address;
            }
            toast("Đã chọn địa chỉ giao hàng từ sổ địa chỉ", "success");
          }}
          className={`saved-addr-card nx-option-card p-3 rounded-4 bg-surface-lowest nx-cursor-pointer d-flex flex-column gap-1 ${
            isActive ? "active" : ""
          }`}
        >
          <div className="d-flex align-items-center justify-content-between gap-2">
            <span className="nx-font-display nx-title-md fw-bold text-on-surface">
              {addr.name}
            </span>
            <span
              className={`material-symbols-outlined nx-icon-20 addr-check ${
                isActive ? "text-primary" : "text-outline"
              }`}
            >
              {isActive ? "check_circle" : "radio_button_unchecked"}
            </span>
          </div>
          <span className="nx-label-md text-on-surface-variant">{addr.phone}</span>
          <p className="nx-body-sm text-outline mb-0">{addr.address}</p>
        </div>
      );
    });
  };

  return (
    <MainLayout title="Địa Chỉ Giao Hàng (Bước 02) | NEXUS TECH" headerVariant="compact">
      <TemplateMount html={shippingTemplate} onMount={onMount} />
      {savedAddrSlot ? createPortal(renderSavedAddresses(), savedAddrSlot) : null}
      {itemsSlot ? createPortal(renderSelectedItems(), itemsSlot) : null}
      {ledgerSlot ? createPortal(renderLedger(), ledgerSlot) : null}
    </MainLayout>
  );
};
