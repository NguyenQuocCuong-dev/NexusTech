import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate, useSearchParams } from "react-router-dom";
import { TemplateMount } from "../components/common/TemplateMount";
import { MainLayout } from "../components/layout/MainLayout";
import { formatVND, getMembershipTier, useApp } from "../context/AppContext";
import { ROUTES } from "../routes/routes";
import { ApiError, authApi, productApi } from "../services/api";
import accountTemplate from "../templates/account.html?raw";
import addressBookTemplate from "../templates/address-book.html?raw";
import orderHistoryTemplate from "../templates/order-history.html?raw";
import orderTrackingTemplate from "../templates/order-tracking.html?raw";
import type { OrderItemSummary, OrderRecord, ProductItem } from "../types";

type StatusBucket = "all" | "pending" | "shipping" | "delivered" | "cancelled";

const PAYMENT_LABELS: Record<string, string> = {
  vietqr: "VietQR Pro",
  "credit-card": "Thẻ Quốc Tế (Visa/Master)",
  wallets: "Ví Điện Tử",
  installment: "Trả Góp 0%",
  cod: "COD (Đặt cọc 2.000.000₫)"
};

function getPaymentLabel(method?: string): string {
  if (!method) return "VietQR Pro";
  return PAYMENT_LABELS[method.toLowerCase()] || method;
}

function getStatusBucket(status?: string): Exclude<StatusBucket, "all"> {
  const s = (status || "").toLowerCase();
  if (s.includes("hủy")) return "cancelled";
  if (s.includes("đã giao") || s.includes("hoàn tất") || s.includes("thành công")) {
    return "delivered";
  }
  if (s.includes("đang giao") || s.includes("vận chuyển")) return "shipping";
  return "pending";
}

function getStatusMeta(status?: string): {
  label: string;
  badgeClass: string;
  icon: string;
  stepIndex: number;
} {
  const bucket = getStatusBucket(status);
  if (bucket === "cancelled") {
    return {
      label: status || "Đã hủy",
      badgeClass: "bg-danger-subtle text-danger",
      icon: "cancel",
      stepIndex: 0
    };
  }
  if (bucket === "delivered") {
    return {
      label: status || "Đã giao",
      badgeClass: "bg-success-subtle text-success",
      icon: "check_circle",
      stepIndex: 5
    };
  }
  if (bucket === "shipping") {
    return {
      label: status || "Đang giao hàng",
      badgeClass: "bg-primary-soft text-primary",
      icon: "local_shipping",
      stepIndex: 4
    };
  }
  return {
    label: status || "Chờ xác nhận",
    badgeClass: "bg-secondary-soft text-secondary",
    icon: "schedule",
    stepIndex: 2
  };
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function matchOrderItemProduct(
  catalog: ProductItem[],
  item: OrderItemSummary
): ProductItem | undefined {
  if (!catalog.length) return undefined;
  if (item.id) {
    const byId = catalog.find(
      (p) => String(p.id) === String(item.id) || p.slug === String(item.id)
    );
    if (byId) return byId;
  }
  if (item.slug) {
    const bySlug = catalog.find((p) => p.slug === item.slug);
    if (bySlug) return bySlug;
  }
  const normName = normalizeText(item.name);
  const direct = catalog.find(
    (p) =>
      normalizeText(p.name).includes(normName) || normName.includes(normalizeText(p.name))
  );
  if (direct) return direct;

  const tokens = normName.split(" ").filter((t) => t.length >= 3);
  let best: ProductItem | undefined;
  let bestScore = 0;
  for (const p of catalog) {
    const target = normalizeText(`${p.name} ${p.brand} ${p.slug}`);
    const score = tokens.reduce((acc, tok) => (target.includes(tok) ? acc + 1 : acc), 0);
    if (score > bestScore) {
      bestScore = score;
      best = p;
    }
  }
  return bestScore >= 2 ? best : undefined;
}

function useProductCatalog(): ProductItem[] {
  const [catalog, setCatalog] = useState<ProductItem[]>([]);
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
  return catalog;
}

interface ProfileSecurityModalProps {
  initialName: string;
  initialPhone: string;
  initialEmail: string;
  onUpdatedUser: (u: Parameters<ReturnType<typeof useApp>["loginUser"]>[0]) => void;
  onClose: () => void;
  onToast: ReturnType<typeof useApp>["toast"];
}

const ProfileSecurityModalContent: React.FC<ProfileSecurityModalProps> = ({
  initialName,
  initialPhone,
  initialEmail,
  onUpdatedUser,
  onClose,
  onToast
}) => {
  const [tab, setTab] = useState<"profile" | "password">("profile");
  const [fullName, setFullName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [email, setEmail] = useState(initialEmail);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (fullName.trim().length < 2) {
      setErrorMsg("Họ và tên phải có ít nhất 2 ký tự.");
      return;
    }
    setSaving(true);
    try {
      const updated = await authApi.updateProfile({
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim()
      });
      onUpdatedUser(updated);
      onClose();
      onToast("Đã cập nhật thông tin tài khoản thành công!", "success");
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError ? err.message : "Không thể cập nhật thông tin. Vui lòng thử lại."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (!currentPassword) {
      setErrorMsg("Vui lòng nhập mật khẩu hiện tại.");
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg("Mật khẩu mới phải có ít nhất 6 ký tự.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg("Mật khẩu xác nhận không khớp.");
      return;
    }
    setSaving(true);
    try {
      await authApi.changePassword({ currentPassword, newPassword });
      onClose();
      onToast("Đổi mật khẩu thành công!", "success");
    } catch (err) {
      setErrorMsg(
        err instanceof ApiError ? err.message : "Mật khẩu hiện tại không chính xác."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="d-flex flex-column gap-3">
      {/* Segmented Tab Switcher */}
      <div className="d-grid nx-cols-2 gap-1 p-1 rounded-3 bg-surface-low">
        <button
          type="button"
          className={`py-2 px-3 rounded-2 nx-label-md d-flex align-items-center justify-content-center gap-2 nx-transition ${
            tab === "profile"
              ? "bg-surface-lowest text-primary fw-bold shadow-sm"
              : "text-on-surface-variant fw-medium"
          }`}
          onClick={() => {
            setTab("profile");
            setErrorMsg("");
          }}
        >
          <span className="material-symbols-outlined nx-icon-18">person</span>
          <span>Thông tin & SĐT</span>
        </button>
        <button
          type="button"
          className={`py-2 px-3 rounded-2 nx-label-md d-flex align-items-center justify-content-center gap-2 nx-transition ${
            tab === "password"
              ? "bg-surface-lowest text-primary fw-bold shadow-sm"
              : "text-on-surface-variant fw-medium"
          }`}
          onClick={() => {
            setTab("password");
            setErrorMsg("");
          }}
        >
          <span className="material-symbols-outlined nx-icon-18">lock</span>
          <span>Đổi mật khẩu</span>
        </button>
      </div>

      {errorMsg && (
        <div className="alert alert-danger d-flex align-items-center gap-2 rounded-3 py-2 px-3 small mb-0">
          <span className="material-symbols-outlined nx-icon-18 flex-shrink-0">error</span>
          <span>{errorMsg}</span>
        </div>
      )}

      {tab === "profile" ? (
        <form className="d-flex flex-column gap-3" onSubmit={handleSaveProfile}>
          <div>
            <label className="form-label small fw-semibold text-on-surface mb-1">Họ và tên</label>
            <input
              type="text"
              className="form-control rounded-3 py-2"
              required
              minLength={2}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </div>
          <div className="row g-3">
            <div className="col-12 col-sm-6">
              <label className="form-label small fw-semibold text-on-surface mb-1">
                Số điện thoại
              </label>
              <input
                type="tel"
                className="form-control rounded-3 py-2"
                placeholder="09xx xxx xxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="col-12 col-sm-6">
              <label className="form-label small fw-semibold text-on-surface mb-1">Email</label>
              <input
                type="email"
                className="form-control rounded-3 py-2"
                placeholder="name@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>
          <div className="d-flex justify-content-end gap-2 pt-2 border-top border-surface">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-light rounded-3 fw-semibold px-3"
              disabled={saving}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="btn btn-primary rounded-3 fw-bold px-4"
              disabled={saving}
            >
              {saving ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
          </div>
        </form>
      ) : (
        <form className="d-flex flex-column gap-3" onSubmit={handleChangePassword}>
          <div>
            <label className="form-label small fw-semibold text-on-surface mb-1">
              Mật khẩu hiện tại
            </label>
            <input
              type={showPwd ? "text" : "password"}
              className="form-control rounded-3 py-2"
              required
              placeholder="Nhập mật khẩu đang dùng"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div className="row g-3">
            <div className="col-12 col-sm-6">
              <label className="form-label small fw-semibold text-on-surface mb-1">
                Mật khẩu mới
              </label>
              <input
                type={showPwd ? "text" : "password"}
                className="form-control rounded-3 py-2"
                required
                minLength={6}
                placeholder="Tối thiểu 6 ký tự"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <div className="col-12 col-sm-6">
              <label className="form-label small fw-semibold text-on-surface mb-1">
                Xác nhận mật khẩu
              </label>
              <input
                type={showPwd ? "text" : "password"}
                className="form-control rounded-3 py-2"
                required
                minLength={6}
                placeholder="Nhập lại mật khẩu mới"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
          </div>
          <div className="form-check">
            <input
              id="toggleModalPwd"
              type="checkbox"
              className="form-check-input"
              checked={showPwd}
              onChange={(e) => setShowPwd(e.target.checked)}
            />
            <label htmlFor="toggleModalPwd" className="form-check-label small text-on-surface-variant">
              Hiện mật khẩu
            </label>
          </div>
          <div className="d-flex justify-content-end gap-2 pt-2 border-top border-surface">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-light rounded-3 fw-semibold px-3"
              disabled={saving}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="btn btn-primary rounded-3 fw-bold px-4"
              disabled={saving}
            >
              {saving ? "Đang cập nhật..." : "Đổi mật khẩu"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

function useSharedAccountActions() {
  const { state, addToCart, loginUser, addAddress, openModal, closeModal, openVoucherModal, toast } =
    useApp();
  const navigate = useNavigate();

  return useCallback(
    (root: HTMLElement) => {
      if (state.user) {
        const welcomeEl = root.querySelector("#acc-welcome-name");
        if (welcomeEl && state.user.name) welcomeEl.textContent = state.user.name;
      }

      root.querySelectorAll<HTMLElement>("[data-voucher-code]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          const code = btn.getAttribute("data-voucher-code") || "";
          toast(
            code
              ? `Mã giảm giá ${code} sẽ được áp dụng tại bước Thanh toán!`
              : "Mã giảm giá sẽ được áp dụng tại bước Thanh toán!",
            "info"
          );
          navigate(ROUTES.PRODUCTS);
        });
      });

      root.querySelectorAll<HTMLElement>("main button, main a").forEach((el) => {
        if (el.closest("#account-sidebar")) return;
        const lower = (el.textContent || "").trim().toLowerCase();

        if (lower.includes("chỉnh sửa hồ sơ")) {
          el.addEventListener("click", () => {
            const cur = state.user || { name: "", email: "", phone: "" };
            openModal(
              "Chỉnh sửa hồ sơ & Bảo mật",
              <ProfileSecurityModalContent
                initialName={cur.name || ""}
                initialPhone={cur.phone || ""}
                initialEmail={cur.email || ""}
                onUpdatedUser={loginUser}
                onClose={closeModal}
                onToast={toast}
              />
            );
          });
        } else if (lower.includes("đổi quà") || lower.includes("xem tất cả (5)")) {
          el.addEventListener("click", (e) => {
            e.preventDefault();
            openVoucherModal();
          });
        } else if (lower.includes("kích hoạt e-warranty")) {
          el.addEventListener("click", () => {
            let serial = "";
            openModal(
              "Kích hoạt bảo hành điện tử e-Warranty",
              <form
                className="d-flex flex-column gap-3"
                onSubmit={(ev) => {
                  ev.preventDefault();
                  closeModal();
                  toast(
                    `Đã kích hoạt e-Warranty 24 tháng cho thiết bị ${serial.trim().toUpperCase()}!`,
                    "success"
                  );
                }}
              >
                <div>
                  <label className="form-label small fw-bold mb-1">Số Serial / IMEI thiết bị</label>
                  <div className="nx-input-box">
                    <input
                      type="text"
                      required
                      placeholder="VD: ROG-25G16-99202"
                      onChange={(e) => (serial = e.target.value)}
                    />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary rounded-3 fw-bold">
                  Kích hoạt ngay
                </button>
              </form>
            );
          });
        } else if (lower.includes("thêm địa chỉ mới") || lower.includes("tạo địa chỉ")) {
          el.addEventListener("click", (e) => {
            e.preventDefault();
            let label = "Nhà riêng";
            let name = state.user?.name || "";
            let phone = state.user?.phone || "";
            let address = "";
            let isDefault = false;
            openModal(
              "Thêm địa chỉ nhận hàng mới",
              <form
                className="d-flex flex-column gap-3"
                onSubmit={async (ev) => {
                  ev.preventDefault();
                  try {
                    await addAddress({
                      label: label.trim() || "Nhà riêng",
                      name: name.trim(),
                      phone: phone.trim(),
                      address: address.trim(),
                      isDefault
                    });
                    closeModal();
                    toast(`Đã thêm địa chỉ nhận hàng cho ${name.trim()}`, "success");
                  } catch (err) {
                    toast(
                      err instanceof ApiError
                        ? err.message
                        : "Không thể lưu địa chỉ. Vui lòng thử lại.",
                      "warning"
                    );
                  }
                }}
              >
                <div>
                  <label className="form-label small fw-semibold text-on-surface-variant mb-1">
                    Nhãn địa chỉ
                  </label>
                  <div className="nx-input-box">
                    <input
                      type="text"
                      defaultValue={label}
                      placeholder="Nhà riêng / Văn phòng"
                      onChange={(ev2) => (label = ev2.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="form-label small fw-semibold text-on-surface-variant mb-1">
                    Họ và tên người nhận
                  </label>
                  <div className="nx-input-box">
                    <input
                      type="text"
                      required
                      defaultValue={name}
                      placeholder="Nhập họ và tên người nhận"
                      onChange={(ev2) => (name = ev2.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="form-label small fw-semibold text-on-surface-variant mb-1">
                    Số điện thoại
                  </label>
                  <div className="nx-input-box">
                    <input
                      type="tel"
                      required
                      defaultValue={phone}
                      placeholder="Nhập số điện thoại liên hệ"
                      onChange={(ev2) => (phone = ev2.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="form-label small fw-semibold text-on-surface-variant mb-1">
                    Địa chỉ chi tiết
                  </label>
                  <div className="nx-input-box">
                    <input
                      type="text"
                      required
                      placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành"
                      onChange={(ev2) => (address = ev2.target.value)}
                    />
                  </div>
                </div>
                <div className="form-check">
                  <input
                    id="addr-default"
                    type="checkbox"
                    className="form-check-input"
                    onChange={(ev2) => (isDefault = ev2.target.checked)}
                  />
                  <label
                    className="form-check-label small fw-medium text-on-surface"
                    htmlFor="addr-default"
                  >
                    Đặt làm địa chỉ mặc định
                  </label>
                </div>
                <div className="d-flex justify-content-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="btn btn-outline-secondary btn-sm rounded-3 fw-bold"
                  >
                    Hủy
                  </button>
                  <button type="submit" className="btn btn-primary btn-sm rounded-3 fw-bold">
                    Lưu địa chỉ
                  </button>
                </div>
              </form>
            );
          });
        } else if (lower.includes("xuất báo cáo chi tiêu")) {
          el.addEventListener("click", () =>
            toast("Đang xuất báo cáo chi tiêu PDF...", "success")
          );
        } else if (
          lower.includes("tra cứu chính sách bảo hành") ||
          lower.includes("yêu cầu đổi trả")
        ) {
          el.addEventListener("click", () =>
            toast("Đã mở trung tâm hỗ trợ Đổi trả 30 ngày & Bảo hành VIP 1:1", "info")
          );
        } else if (lower.includes("quản lý sổ địa chỉ")) {
          el.addEventListener("click", (e) => {
            e.preventDefault();
            navigate(ROUTES.ADDRESS_BOOK);
          });
        }
      });
    },
    [
      addAddress,
      addToCart,
      closeModal,
      loginUser,
      navigate,
      openModal,
      openVoucherModal,
      state.user,
      toast
    ]
  );
}

// ============================================================================
// 1. ACCOUNT OVERVIEW PAGE (/account)
// ============================================================================
export const AccountPage: React.FC = () => {
  const { state, vouchers, toast } = useApp();
  const navigate = useNavigate();
  const sharedMount = useSharedAccountActions();
  const rootRef = useRef<HTMLElement | null>(null);
  const [mountSeq, setMountSeq] = useState(0);
  const [defaultAddrSlot, setDefaultAddrSlot] = useState<HTMLElement | null>(null);
  const [voucherListSlot, setVoucherListSlot] = useState<HTMLElement | null>(null);

  const nonCancelledOrders = useMemo(
    () => state.orders.filter((o) => getStatusBucket(o.status) !== "cancelled"),
    [state.orders]
  );
  const activeOrders = useMemo(
    () =>
      state.orders.filter((o) => {
        const b = getStatusBucket(o.status);
        return b === "pending" || b === "shipping";
      }),
    [state.orders]
  );
  const totalSpent = useMemo(
    () => nonCancelledOrders.reduce((sum, o) => sum + (o.total || 0), 0),
    [nonCancelledOrders]
  );
  const membershipTier = useMemo(() => getMembershipTier(totalSpent), [totalSpent]);
  const totalDevices = useMemo(
    () =>
      nonCancelledOrders.reduce(
        (sum, o) => sum + (o.items || []).reduce((s, i) => s + (i.qty || 1), 0),
        0
      ),
    [nonCancelledOrders]
  );
  const latestOrder = state.lastOrder || state.orders[0];

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (state.user?.name) {
      const welcomeEl = root.querySelector("#acc-welcome-name");
      if (welcomeEl) welcomeEl.textContent = state.user.name;
    }

    // Update welcome header badge & description to match real tier
    const welcomeBadge = root.querySelector<HTMLElement>(
      "section > .bg-surface-lowest .badge.rounded-pill"
    );
    if (welcomeBadge) {
      welcomeBadge.textContent = membershipTier.badge;
    }
    const welcomeDesc = root.querySelector<HTMLElement>(
      "section > .bg-surface-lowest p.nx-body-md"
    );
    if (welcomeDesc) {
      welcomeDesc.textContent = membershipTier.nextTierName
        ? `Chào mừng trở lại NEXUS TECH! Hạng hiện tại của bạn là ${membershipTier.name}. Chi tiêu thêm ${formatVND(
            membershipTier.remainingToNext
          )} để thăng hạng ${membershipTier.nextTierName}.`
        : "Chào mừng trở lại NEXUS TECH! Bạn đang là thành viên VIP Kim Cương với đầy đủ đặc quyền bảo hành và giao vận ưu tiên.";
    }

    // Update the 4 quick metric cards from live state.orders
    const metricCards = root.querySelectorAll<HTMLElement>(
      "section > .d-grid.nx-cols-1.nx-cols-sm-2.nx-cols-xl-4 > div"
    );
    if (metricCards.length >= 4) {
      // Card 1: Real Membership Tier & progress
      const tierH3 = metricCards[0].querySelector<HTMLElement>("h3");
      if (tierH3) tierH3.textContent = membershipTier.name;
      const tierSub = metricCards[0].querySelector<HTMLElement>("p.nx-label-sm.text-secondary");
      if (tierSub) tierSub.textContent = membershipTier.subtitle;
      const progressHeader = metricCards[0].querySelector<HTMLElement>(
        ".mt-3.pt-3 .d-flex.justify-content-between"
      );
      if (progressHeader) {
        const spans = progressHeader.querySelectorAll("span");
        if (spans[0]) {
          spans[0].textContent = membershipTier.nextTierName
            ? `Tiến độ lên ${membershipTier.nextTierName}`
            : "Đã đạt hạng cao nhất";
        }
        if (spans[1]) spans[1].textContent = `${membershipTier.progressPct}%`;
      }
      const progressBar = metricCards[0].querySelector<HTMLElement>(".bg-secondary.h-100");
      if (progressBar) {
        progressBar.style.width = `${membershipTier.progressPct}%`;
      }
      const spendNote = metricCards[0].querySelector<HTMLElement>("p.nx-label-sm.text-outline");
      if (spendNote) {
        spendNote.textContent = membershipTier.nextTierName
          ? `Còn ${formatVND(membershipTier.remainingToNext)} để lên ${membershipTier.nextTierName}`
          : `Tổng chi tiêu: ${formatVND(totalSpent)} (${nonCancelledOrders.length} đơn)`;
      }

      // Card 2: Rewards points
      const pts = Math.floor(totalSpent / 100000);
      const ptsH3 = metricCards[1].querySelector<HTMLElement>("h3");
      const ptsDesc = metricCards[1].querySelector<HTMLElement>("p.nx-label-sm.text-primary");
      if (ptsH3) {
        ptsH3.innerHTML = `${pts.toLocaleString("vi-VN")} <span class="nx-label-md fw-normal text-on-surface-variant">pts</span>`;
      }
      if (ptsDesc) {
        ptsDesc.textContent = `Tương đương ${formatVND(pts * 100)} khi thanh toán`;
      }

      // Card 3: Processing / active orders
      const activeH3 = metricCards[2].querySelector<HTMLElement>("h3");
      const activeDesc = metricCards[2].querySelector<HTMLElement>("p.nx-label-sm.text-secondary");
      if (activeH3) {
        activeH3.innerHTML = `${String(activeOrders.length).padStart(
          2,
          "0"
        )} <span class="nx-label-md fw-normal text-on-surface-variant">đơn hàng</span>`;
      }
      if (activeDesc) {
        activeDesc.textContent = `Tổng cộng ${state.orders.length} đơn đã đặt`;
      }

      // Card 4: Devices owned
      const devH3 = metricCards[3].querySelector<HTMLElement>("h3");
      if (devH3) {
        devH3.innerHTML = `${String(totalDevices).padStart(
          2,
          "0"
        )} <span class="nx-label-md fw-normal text-on-surface-variant">thiết bị</span>`;
      }
    }

    // Update Section 3: Live Order Snapshot with latest real order (or empty state)
    const snapshotCard = root.querySelector<HTMLElement>(
      "section > .bg-surface-lowest.rounded-4.p-4.shadow-sm.position-relative.overflow-hidden"
    );
    if (snapshotCard) {
      if (latestOrder) {
        const titleSpan = snapshotCard.querySelector<HTMLElement>(".nx-font-display.nx-title-md");
        if (titleSpan) {
          titleSpan.textContent = `Đơn hàng #${latestOrder.code}`;
        }
        const badgeSpan = snapshotCard.querySelector<HTMLElement>(".rounded-pill.nx-label-sm.fw-bold");
        if (badgeSpan) {
          badgeSpan.textContent = latestOrder.status;
        }
        const itemsSummaryP = snapshotCard.querySelector<HTMLElement>(
          "p.nx-body-sm.text-on-surface-variant"
        );
        if (itemsSummaryP) {
          const names = (latestOrder.items || [])
            .map((i) => `${i.name} (x${i.qty || 1})`)
            .join(" • ");
          itemsSummaryP.textContent = `${names || "Đơn hàng NEXUS TECH"} — ${formatVND(
            latestOrder.total
          )}`;
        }
        const statusTextSpan = snapshotCard.querySelector<HTMLElement>(
          ".bg-secondary-soft .d-flex.align-items-center span:last-child"
        );
        if (statusTextSpan) {
          statusTextSpan.textContent = `Trạng thái: ${latestOrder.status} • Đặt ngày ${latestOrder.date}`;
        }

        // Update dynamic 4-step delivery stepper based on real order status from Admin/DB
        const stepperContainer = snapshotCard.querySelector<HTMLElement>(
          ".d-grid.position-relative"
        );
        if (stepperContainer) {
          const bucket = getStatusBucket(latestOrder.status);
          const driverSpan = snapshotCard.querySelector<HTMLElement>(
            ".bg-secondary-soft .nx-label-sm.text-on-surface-variant"
          );
          if (driverSpan) {
            driverSpan.textContent =
              bucket === "delivered"
                ? "Giao hàng thành công • Cảm ơn bạn!"
                : bucket === "cancelled"
                ? "Đơn hàng đã bị hủy"
                : bucket === "shipping"
                ? "Tài xế NEXUS Express đang giao"
                : "Đang chờ xác nhận từ cửa hàng";
          }

          if (bucket === "cancelled") {
            stepperContainer.innerHTML = `
              <div class="nx-span-4 p-3 rounded-3 bg-error-container text-error d-flex align-items-center gap-2 small fw-semibold">
                <span class="material-symbols-outlined nx-icon-20">cancel</span>
                <span>Đơn hàng #${latestOrder.code} đã hủy vào ngày ${latestOrder.date}.</span>
              </div>
            `;
          } else {
            const activeStep =
              bucket === "delivered" ? 4 : bucket === "shipping" ? 3 : 1;
            const linePct =
              activeStep === 4 ? 100 : activeStep === 3 ? 66 : 12;

            const steps = [
              {
                num: 1,
                label: "Đã đặt hàng",
                sub: latestOrder.date,
                icon: "receipt_long"
              },
              {
                num: 2,
                label: "Đóng seal & KCS",
                sub: activeStep >= 3 ? "Hoàn tất" : "Đang chờ",
                icon: "inventory_2"
              },
              {
                num: 3,
                label: "Đang giao hàng 2H",
                sub:
                  activeStep === 4
                    ? "Đã hoàn tất"
                    : activeStep === 3
                    ? "Đang trên đường giao"
                    : "Chưa bàn giao",
                icon: "moped"
              },
              {
                num: 4,
                label: "Đã giao nhận",
                sub: activeStep === 4 ? "Giao thành công" : "Dự kiến sớm",
                icon: "task_alt"
              }
            ];

            stepperContainer.className = "position-relative pt-1";
            stepperContainer.style.display = "grid";
            stepperContainer.style.gridTemplateColumns = "repeat(4, minmax(0, 1fr))";
            stepperContainer.style.gap = "0.75rem";
            stepperContainer.innerHTML =
              steps
                .map((s) => {
                  const isDone = activeStep > s.num || (activeStep === 4 && s.num === 4);
                  const isCurrent = activeStep === s.num && activeStep < 4;
                  const circleCls = isDone
                    ? "bg-primary text-on-primary"
                    : isCurrent
                    ? "bg-secondary text-on-secondary"
                    : "bg-surface-container text-outline";
                  const titleCls = isCurrent
                    ? "fw-bold text-secondary"
                    : isDone
                    ? "fw-bold text-on-surface"
                    : "fw-medium text-on-surface-variant";
                  const subCls = isCurrent
                    ? "text-secondary fw-semibold"
                    : isDone
                    ? "text-primary fw-medium"
                    : "text-outline";
                  const iconName = isDone ? "check" : s.icon;

                  return `
                    <div class="d-flex flex-column align-items-center text-center">
                      <div class="nx-box-8 rounded-pill ${circleCls} d-flex align-items-center justify-content-center fw-bold nx-label-md z-1">
                        <span class="material-symbols-outlined nx-icon-16">${iconName}</span>
                      </div>
                      <p class="${titleCls} mt-2 mb-0 nx-label-md">${s.label}</p>
                      <p class="nx-label-sm ${subCls} mb-0">${s.sub}</p>
                    </div>
                  `;
                })
                .join("") +
              `<div class="position-absolute nx-h-line bg-surface-container" style="top: 19px; left: 12.5%; right: 12.5%;">
                <div class="bg-primary h-100 nx-transition" style="width: ${linePct}%;"></div>
              </div>`;
          }
        }
      } else {
        snapshotCard.innerHTML = `
          <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 py-2">
            <div class="d-flex align-items-center gap-3">
              <div class="nx-box-12 rounded-4 bg-surface-low d-flex align-items-center justify-content-center text-outline flex-shrink-0">
                <span class="material-symbols-outlined nx-icon-24">local_shipping</span>
              </div>
              <div>
                <h2 class="nx-font-display nx-title-md fw-bold text-on-surface mb-1">Chưa có đơn hàng nào đang giao</h2>
                <p class="nx-body-sm text-on-surface-variant mb-0">Bạn chưa đặt đơn hàng nào. Khi đặt hàng, trạng thái giao vận sẽ hiển thị trực tiếp tại đây.</p>
              </div>
            </div>
            <a data-path="san-pham" href="/products" class="btn btn-primary btn-sm rounded-3 fw-bold px-3 py-2 flex-shrink-0 text-decoration-none">
              Mua sắm ngay
            </a>
          </div>
        `;
      }
    }

    // Update Section 5: e-Warranty devices table from real purchased items
    const warrantyTableBody = root.querySelector<HTMLElement>("section table tbody");
    if (warrantyTableBody) {
      const purchasedDevices = nonCancelledOrders.flatMap((ord) =>
        (ord.items || []).map((item, idx) => ({
          name: item.name,
          variant: item.variant || "Chính hãng NEXUS TECH",
          serial: `NX-${ord.code.replace(/[^A-Z0-9]/gi, "").slice(-6)}-${idx + 1}`,
          date: ord.date
        }))
      );

      if (purchasedDevices.length === 0) {
        warrantyTableBody.innerHTML = `
          <tr>
            <td colspan="5" class="py-4 text-center text-outline">
              Chưa có thiết bị nào được kích hoạt bảo hành e-Warranty. Các sản phẩm bạn mua sẽ tự động kích hoạt tại đây.
            </td>
          </tr>
        `;
      } else {
        warrantyTableBody.innerHTML = purchasedDevices
          .slice(0, 6)
          .map(
            (dev) => `
          <tr class="border-bottom border-surface nx-transition">
            <td class="py-3">
              <div class="d-flex align-items-center gap-3">
                <div class="nx-box-10 rounded-3 bg-surface-container d-flex align-items-center justify-content-center text-primary flex-shrink-0">
                  <span class="material-symbols-outlined nx-icon-20">devices</span>
                </div>
                <div>
                  <p class="fw-bold text-on-surface mb-0">${dev.name.replace(/</g, "&lt;")}</p>
                  <p class="nx-label-sm text-on-surface-variant mb-0">${dev.variant.replace(/</g, "&lt;")}</p>
                </div>
              </div>
            </td>
            <td class="py-3 font-monospace nx-label-md text-on-surface-variant">${dev.serial}</td>
            <td class="py-3">
              <span class="d-inline-flex align-items-center gap-1 nx-label-sm fw-bold text-primary">
                <span class="material-symbols-outlined nx-icon-14">verified</span>
                Chính hãng 24 tháng
              </span>
            </td>
            <td class="py-3 text-on-surface fw-medium">Kích hoạt ${dev.date}</td>
            <td class="py-3 text-end">
              <span class="d-inline-flex align-items-center px-2 py-1 rounded-pill nx-label-sm fw-bold bg-primary-fixed text-on-primary-fixed">
                Hoạt động
              </span>
            </td>
          </tr>
        `
          )
          .join("");
      }

      const warrantyFooterSpan = warrantyTableBody
        .closest(".bg-surface-lowest")
        ?.querySelector<HTMLElement>(".pt-2 span");
      if (warrantyFooterSpan) {
        warrantyFooterSpan.textContent = `Hiển thị ${purchasedDevices.length} thiết bị đã kích hoạt`;
      }
    }

    // Update Section 6: VIP Care heading to match real membership tier
    const careHeading = root.querySelector<HTMLElement>("section > .bg-surface-low h4");
    if (careHeading) {
      careHeading.textContent = `Đặc quyền dành cho ${membershipTier.name}`;
    }
  }, [
    activeOrders.length,
    latestOrder,
    mountSeq,
    nonCancelledOrders.length,
    state.orders.length,
    state.user?.name,
    totalDevices,
    totalSpent
  ]);

  const onMount = useCallback(
    (root: HTMLElement) => {
      rootRef.current = root;
      sharedMount(root);
      setMountSeq((n) => n + 1);

      const targetOrderUrl = () =>
        latestOrder?.code
          ? `${ROUTES.ORDER_TRACKING}?code=${encodeURIComponent(latestOrder.code)}`
          : ROUTES.ORDER_TRACKING;

      root.querySelectorAll<HTMLElement>("main button, main a").forEach((el) => {
        if (el.closest("#account-sidebar")) return;
        const lower = (el.textContent || "").trim().toLowerCase();
        if (
          lower.includes("vị trí tài xế") ||
          lower.includes("xem lộ trình") ||
          lower.includes("chi tiết đơn hàng")
        ) {
          el.addEventListener("click", (e) => {
            e.preventDefault();
            navigate(targetOrderUrl());
          });
        } else if (lower === "chi tiết →") {
          el.addEventListener("click", (e) => {
            e.preventDefault();
            navigate(ROUTES.ORDER_HISTORY);
          });
        }
      });

      // Replace Section 4 static default address & static vouchers with live DB portal slots
      const utilGrid = root.querySelector<HTMLElement>(
        "section > .d-grid.nx-cols-1.nx-cols-lg-2.gap-4"
      );
      if (utilGrid) {
        const leftCard = utilGrid.children[0] as HTMLElement | undefined;
        const rightCard = utilGrid.children[1] as HTMLElement | undefined;
        if (leftCard) {
          const editLink = leftCard.querySelector<HTMLAnchorElement>("a");
          if (editLink) {
            editLink.setAttribute("href", ROUTES.ADDRESS_BOOK);
            editLink.addEventListener("click", (e) => {
              e.preventDefault();
              e.stopImmediatePropagation();
              navigate(ROUTES.ADDRESS_BOOK);
            }, true);
          }
          const staticPreviews = Array.from(leftCard.querySelectorAll<HTMLElement>(":scope > .bg-surface-low"));
          const addrSlot = document.createElement("div");
          addrSlot.id = "nx-account-default-addr-slot";
          addrSlot.className = "d-flex flex-column gap-3";
          if (staticPreviews[0]) {
            leftCard.insertBefore(addrSlot, staticPreviews[0]);
            staticPreviews.forEach((p) => p.remove());
          } else {
            leftCard.appendChild(addrSlot);
          }
          setDefaultAddrSlot(addrSlot);
        }
        if (rightCard) {
          const staticVouchers = Array.from(rightCard.querySelectorAll<HTMLElement>(":scope > .bg-surface-low"));
          const vSlot = document.createElement("div");
          vSlot.id = "nx-account-vouchers-slot";
          vSlot.className = "d-flex flex-column gap-3";
          if (staticVouchers[0]) {
            rightCard.insertBefore(vSlot, staticVouchers[0]);
            staticVouchers.forEach((v) => v.remove());
          } else {
            rightCard.appendChild(vSlot);
          }
          setVoucherListSlot(vSlot);
        }
      }

      return () => {
        rootRef.current = null;
        setDefaultAddrSlot(null);
        setVoucherListSlot(null);
      };
    },
    [latestOrder?.code, navigate, sharedMount]
  );

  const defaultAddress = useMemo(
    () => state.addresses.find((a) => a.isDefault) || state.addresses[0] || null,
    [state.addresses]
  );

  const renderDefaultAddress = () => {
    if (!defaultAddress) {
      return (
        <div className="bg-surface-low rounded-3 p-3 d-flex flex-column gap-2">
          <p className="nx-body-sm text-on-surface-variant mb-0">
            Chưa có địa chỉ mặc định. Hãy thêm địa chỉ nhận hàng để thanh toán hỏa tốc 2H nhanh hơn.
          </p>
          <div>
            <button
              type="button"
              onClick={() => navigate(ROUTES.ADDRESS_BOOK)}
              className="btn btn-primary btn-sm rounded-3 fw-bold"
            >
              Thêm địa chỉ ngay
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="bg-surface-low rounded-3 p-3">
        <div className="d-flex align-items-center justify-content-between mb-1 gap-2 flex-wrap">
          <div className="d-flex align-items-center gap-2">
            <span className="fw-bold text-on-surface">{defaultAddress.name}</span>
            <span className="nx-label-md text-on-surface-variant fw-normal">
              | {defaultAddress.phone}
            </span>
          </div>
          <span className="px-2 py-1 rounded-2 nx-label-sm fw-semibold bg-primary-fixed text-on-primary-fixed">
            {defaultAddress.label || "Mặc định"}
          </span>
        </div>
        <p className="nx-body-sm text-on-surface-variant lh-base mb-0">
          {defaultAddress.address}
        </p>
      </div>
    );
  };

  const renderAccountVouchers = () => {
    const activeVouchers = vouchers.filter((v) => v.active);
    if (activeVouchers.length === 0) {
      return (
        <div className="bg-surface-low rounded-3 p-3 text-center nx-body-sm text-on-surface-variant">
          Hiện chưa có mã giảm giá nào đang hoạt động.
        </div>
      );
    }
    return activeVouchers.slice(0, 3).map((v) => (
      <div
        key={v.id}
        className="bg-surface-low rounded-3 p-3 d-flex align-items-center justify-content-between gap-3"
      >
        <div className="d-flex align-items-center gap-3 nx-min-w-0">
          <div className="nx-box-12 rounded-3 bg-secondary-fixed d-flex flex-column align-items-center justify-content-center text-on-secondary-fixed flex-shrink-0 fw-bold">
            <span className="nx-label-sm text-uppercase lh-1">GIẢM</span>
            <span className="nx-label-md nx-font-display lh-1 mt-1">
              {Math.round(v.discountAmount / 1000)}k
            </span>
          </div>
          <div className="nx-min-w-0">
            <p className="fw-bold text-on-surface text-truncate mb-0 font-monospace">{v.code}</p>
            <p className="nx-label-sm text-on-surface-variant mb-0 text-truncate">
              {v.conditionText || `Giảm ${formatVND(v.discountAmount)} khi thanh toán`}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            toast(`Mã giảm giá ${v.code} sẽ được áp dụng tại bước Thanh toán!`, "info");
            navigate(ROUTES.PRODUCTS);
          }}
          className="px-3 py-2 rounded-3 bg-primary text-on-primary nx-label-sm fw-bold flex-shrink-0 border-0"
        >
          Mua hàng
        </button>
      </div>
    ));
  };

  return (
    <MainLayout title="Tổng Quan Tài Khoản | NEXUS TECH">
      <TemplateMount html={accountTemplate} accountSidebarKey="tai-khoan" onMount={onMount} />
      {defaultAddrSlot ? createPortal(renderDefaultAddress(), defaultAddrSlot) : null}
      {voucherListSlot ? createPortal(renderAccountVouchers(), voucherListSlot) : null}
    </MainLayout>
  );
};

// ============================================================================
// 2. ORDER HISTORY PAGE (/account/history)
// ============================================================================
export const OrderHistoryPage: React.FC = () => {
  const { state, addToCart, cancelOrder, openModal, closeModal, toast } = useApp();
  const navigate = useNavigate();
  const sharedMount = useSharedAccountActions();
  const catalog = useProductCatalog();

  const rootRef = useRef<HTMLElement | null>(null);
  const [listSlot, setListSlot] = useState<HTMLElement | null>(null);
  const [tabsSlot, setTabsSlot] = useState<HTMLElement | null>(null);
  const [activeStatus, setActiveStatus] = useState<StatusBucket>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [mountSeq, setMountSeq] = useState(0);

  const counts = useMemo(() => {
    const res: Record<StatusBucket, number> = {
      all: state.orders.length,
      pending: 0,
      shipping: 0,
      delivered: 0,
      cancelled: 0
    };
    state.orders.forEach((o) => {
      res[getStatusBucket(o.status)] += 1;
    });
    return res;
  }, [state.orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.orders.filter((order) => {
      if (activeStatus !== "all" && getStatusBucket(order.status) !== activeStatus) {
        return false;
      }
      if (!q) return true;
      const codeMatch = order.code.toLowerCase().includes(q);
      const itemMatch = (order.items || []).some((i) => i.name.toLowerCase().includes(q));
      const shipMatch = (order.shipping?.address || "").toLowerCase().includes(q);
      return codeMatch || itemMatch || shipMatch;
    });
  }, [activeStatus, searchQuery, state.orders]);

  // Keep top stats cards & header subtitle synced with live state.orders
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const nonCancelled = state.orders.filter((o) => getStatusBucket(o.status) !== "cancelled");
    const totalSpent = nonCancelled.reduce((sum, o) => sum + (o.total || 0), 0);
    const totalPoints = Math.floor(totalSpent / 100000);
    const totalDevices = nonCancelled.reduce(
      (sum, o) => sum + (o.items || []).reduce((s, i) => s + (i.qty || 1), 0),
      0
    );

    const subtitle = root.querySelector<HTMLElement>("main h1 + p");
    if (subtitle) {
      subtitle.textContent = `Quản lý toàn bộ ${state.orders.length} đơn hàng và lịch sử giao nhận của bạn, theo dõi vận đơn hoặc mua lại nhanh.`;
    }

    const statCards = root.querySelectorAll<HTMLElement>(
      ".d-grid.nx-cols-2.nx-cols-lg-4 > div"
    );
    if (statCards.length >= 4) {
      const spendP = statCards[0].querySelector<HTMLElement>("p.nx-font-display");
      if (spendP) spendP.textContent = formatVND(totalSpent);

      const doneP = statCards[1].querySelector<HTMLElement>("p.nx-font-display");
      if (doneP) {
        doneP.innerHTML = `${nonCancelled.length} <span class="nx-body-sm fw-normal text-on-surface-variant">đơn hàng</span>`;
      }

      const ptsP = statCards[2].querySelector<HTMLElement>("p.nx-font-display");
      const ptsSub = statCards[2].querySelector<HTMLElement>("p.nx-label-sm");
      if (ptsP) {
        ptsP.innerHTML = `+${totalPoints.toLocaleString("vi-VN")} <span class="nx-body-sm fw-normal text-on-surface-variant">pts</span>`;
      }
      if (ptsSub) ptsSub.textContent = `Quy đổi: ${formatVND(totalPoints * 100)}`;

      const devP = statCards[3].querySelector<HTMLElement>("p.nx-font-display");
      if (devP) {
        devP.innerHTML = `${totalDevices} <span class="nx-body-sm fw-normal text-on-surface-variant">thiết bị</span>`;
      }
    }
  }, [mountSeq, state.orders]);

  const handleNavigateProduct = useCallback(
    (item: OrderItemSummary) => {
      const matched = matchOrderItemProduct(catalog, item);
      if (matched) {
        navigate(
          `${ROUTES.PRODUCT_DETAIL}?id=${matched.id}&slug=${encodeURIComponent(matched.slug)}`
        );
      } else if (item.id) {
        navigate(`${ROUTES.PRODUCT_DETAIL}?id=${encodeURIComponent(item.id)}`);
      } else {
        navigate(ROUTES.PRODUCTS);
      }
    },
    [catalog, navigate]
  );

  const handleReorder = useCallback(
    (order: OrderRecord) => {
      if (!order.items?.length) return;
      order.items.forEach((item) => {
        const matched = matchOrderItemProduct(catalog, item);
        addToCart({
          id: matched ? String(matched.id) : item.id,
          name: matched?.name || item.name,
          variant: item.variant || matched?.specs?.[0] || "Chính hãng VN/A",
          price: matched?.price ?? item.price,
          originalPrice: matched?.originalPrice ?? item.price,
          qty: item.qty || 1
        });
      });
      toast(`Đã thêm ${order.items.length} sản phẩm từ đơn #${order.code} vào giỏ hàng!`, "success");
      navigate(ROUTES.CART);
    },
    [addToCart, catalog, navigate, toast]
  );

  const handleOpenDetailModal = useCallback(
    (order: OrderRecord) => {
      const ship = order.shipping || state.shipping;
      const meta = getStatusMeta(order.status);
      const itemsSubtotal = (order.items || []).reduce(
        (sum, i) => sum + i.price * (i.qty || 1),
        0
      );
      const subtotal = order.subtotal ?? itemsSubtotal;
      const shippingFee = order.shippingFee ?? 0;
      const vatFee = order.vatFee ?? (ship?.vatEnabled ? ship?.vatFee ?? 0 : 0);
      const voucherDiscount =
        order.voucherDiscount ??
        Math.max(0, subtotal + shippingFee + vatFee - order.total);
      openModal(
        `Chi tiết đơn hàng #${order.code}`,
        <div className="d-flex flex-column gap-3 small">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 p-3 rounded-3 bg-surface-low">
            <div>
              <div className="fw-bold text-on-surface">Ngày đặt: {order.date}</div>
              <div className="text-on-surface-variant">
                Thanh toán: <strong>{getPaymentLabel(order.paymentMethod)}</strong>
              </div>
            </div>
            <span className={`px-3 py-1 rounded-pill fw-bold ${meta.badgeClass}`}>
              {meta.label}
            </span>
          </div>

          {ship ? (
            <div className="p-3 rounded-3 bg-surface-low">
              <div className="fw-bold text-on-surface mb-1">Thông tin giao nhận</div>
              <div>
                <strong>{ship.fullName}</strong> • {ship.phone}
              </div>
              <div className="text-on-surface-variant">{ship.address}</div>
            </div>
          ) : null}

          <div className="d-flex flex-column gap-2">
            <div className="fw-bold text-on-surface">
              Sản phẩm ({order.items.reduce((s, i) => s + (i.qty || 1), 0)})
            </div>
            {order.items.map((item, idx) => (
              <div
                key={`${order.code}-modal-${idx}`}
                className="d-flex align-items-center justify-content-between gap-2 p-2 rounded-3 bg-surface-low"
              >
                <div className="nx-min-w-0">
                  <div className="fw-semibold text-on-surface">{item.name}</div>
                  <div className="text-outline">
                    {item.variant ? `${item.variant} • ` : ""}SL: {item.qty || 1}
                  </div>
                </div>
                <div className="fw-bold text-primary flex-shrink-0">
                  {formatVND(item.price * (item.qty || 1))}
                </div>
              </div>
            ))}
          </div>

          <div className="d-flex flex-column gap-1 pt-2 border-top border-surface">
            <div className="d-flex align-items-center justify-content-between text-on-surface-variant">
              <span>Tạm tính</span>
              <span className="fw-semibold text-on-surface">{formatVND(subtotal)}</span>
            </div>
            {voucherDiscount > 0 ? (
              <div className="d-flex align-items-center justify-content-between text-success fw-semibold">
                <span>
                  Giảm giá Voucher{order.voucherCode ? ` (${order.voucherCode})` : ""}
                </span>
                <span className="fw-bold">-{formatVND(voucherDiscount)}</span>
              </div>
            ) : null}
            <div className="d-flex align-items-center justify-content-between text-on-surface-variant">
              <span>Phí vận chuyển</span>
              <span className="fw-semibold text-primary">
                {shippingFee > 0 ? formatVND(shippingFee) : "Miễn phí"}
              </span>
            </div>
            {vatFee > 0 ? (
              <div className="d-flex align-items-center justify-content-between text-on-surface-variant">
                <span>Thuế VAT (10%)</span>
                <span className="fw-semibold text-on-surface">+{formatVND(vatFee)}</span>
              </div>
            ) : null}
            <div className="d-flex align-items-center justify-content-between pt-2 mt-1 border-top border-surface">
              <span className="fw-bold text-on-surface">Tổng thanh toán</span>
              <span className="fs-6 fw-bolder" style={{ color: "#ea580c" }}>
                {formatVND(order.total)}
              </span>
            </div>
          </div>

          <div className="d-flex justify-content-end gap-2 pt-1">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm rounded-3 fw-bold"
              onClick={closeModal}
            >
              Đóng
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm rounded-3 fw-bold"
              onClick={() => {
                closeModal();
                navigate(`${ROUTES.ORDER_TRACKING}?code=${encodeURIComponent(order.code)}`);
              }}
            >
              Theo dõi đơn hàng
            </button>
          </div>
        </div>
      );
    },
    [closeModal, navigate, openModal, state.shipping]
  );

  const onMount = useCallback(
    (root: HTMLElement) => {
      rootRef.current = root;
      sharedMount(root);
      setMountSeq((n) => n + 1);

      // Insert status filter tabs slot inside the filter bar
      const filterCard = root.querySelector<HTMLElement>(
        "#historySearchInput"
      )?.closest<HTMLElement>(".bg-surface-lowest");
      if (filterCard) {
        const tabsContainer = document.createElement("div");
        tabsContainer.id = "nx-history-status-tabs";
        tabsContainer.className = "mt-3 pt-3 border-top border-surface";
        filterCard.appendChild(tabsContainer);
        setTabsSlot(tabsContainer);
      }

      // Wire search input
      const searchInput = root.querySelector<HTMLInputElement>("#historySearchInput");
      const onSearch = () => setSearchQuery(searchInput?.value || "");
      searchInput?.addEventListener("input", onSearch);

      // Replace static list of <article> orders with a dynamic portal container
      const firstArticle = root.querySelector<HTMLElement>("main article");
      const listContainer = firstArticle?.parentElement;
      if (listContainer) {
        listContainer.innerHTML = "";
        setListSlot(listContainer);
      }

      return () => {
        searchInput?.removeEventListener("input", onSearch);
        rootRef.current = null;
        setTabsSlot(null);
        setListSlot(null);
      };
    },
    [sharedMount]
  );

  const renderStatusTabs = () => {
    const tabs: Array<{ key: StatusBucket; label: string }> = [
      { key: "all", label: "Tất cả" },
      { key: "pending", label: "Chờ xác nhận" },
      { key: "shipping", label: "Đang giao hàng" },
      { key: "delivered", label: "Đã giao / Hoàn tất" },
      { key: "cancelled", label: "Đã hủy" }
    ];
    return (
      <div className="d-flex align-items-center gap-2 overflow-x-auto pb-1 text-nowrap">
        {tabs.map((tab) => {
          const isActive = activeStatus === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveStatus(tab.key)}
              className={`px-3 py-1 rounded-pill nx-label-md nx-transition border-0 d-inline-flex align-items-center gap-1 ${
                isActive
                  ? "bg-primary text-on-primary fw-bold shadow-sm"
                  : "bg-surface-low text-on-surface-variant nx-hover-bg-high"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-2 rounded-pill nx-label-sm fw-bold ${
                  isActive ? "bg-white text-primary" : "bg-surface-container text-on-surface"
                }`}
              >
                {counts[tab.key]}
              </span>
            </button>
          );
        })}
      </div>
    );
  };

  const renderOrderList = () => {
    if (filteredOrders.length === 0) {
      return (
        <div className="bg-surface-lowest rounded-4 p-5 shadow-sm border border-surface text-center d-flex flex-column align-items-center gap-3">
          <span className="material-symbols-outlined text-outline" style={{ fontSize: 48 }}>
            receipt_long
          </span>
          <div>
            <h3 className="nx-font-display nx-title-lg fw-bold text-on-surface mb-1">
              Không tìm thấy đơn hàng nào
            </h3>
            <p className="nx-body-sm text-on-surface-variant mb-0">
              {searchQuery || activeStatus !== "all"
                ? "Hãy thử đổi bộ lọc trạng thái hoặc xóa từ khóa tìm kiếm."
                : "Bạn chưa có đơn hàng nào. Hãy khám phá sản phẩm công nghệ tại NEXUS TECH!"}
            </p>
          </div>
          {searchQuery || activeStatus !== "all" ? (
            <button
              type="button"
              className="px-4 py-2 rounded-3 bg-primary text-on-primary nx-label-md fw-bold border-0"
              onClick={() => {
                setActiveStatus("all");
                setSearchQuery("");
                const input = rootRef.current?.querySelector<HTMLInputElement>(
                  "#historySearchInput"
                );
                if (input) input.value = "";
              }}
            >
              Xem tất cả đơn hàng
            </button>
          ) : (
            <button
              type="button"
              className="px-4 py-2 rounded-3 bg-primary text-on-primary nx-label-md fw-bold border-0"
              onClick={() => navigate(ROUTES.PRODUCTS)}
            >
              Mua sắm ngay
            </button>
          )}
        </div>
      );
    }

    return filteredOrders.map((order) => {
      const meta = getStatusMeta(order.status);
      const bucket = getStatusBucket(order.status);
      const canCancel = bucket === "pending" || bucket === "shipping";
      const ship = order.shipping || state.shipping;

      return (
        <article
          key={order.code}
          className="bg-surface-lowest rounded-4 shadow-sm border border-surface overflow-hidden nx-hover-lift nx-transition"
        >
          {/* Order Header */}
          <div className="bg-surface-low px-3 py-2 d-flex flex-wrap align-items-center justify-content-between gap-3 border-bottom border-surface">
            <div className="d-flex flex-wrap align-items-center gap-3">
              <div className="d-flex align-items-center gap-1">
                <span className="nx-label-sm text-on-surface-variant fw-medium">MÃ ĐƠN:</span>
                <span className="nx-font-display nx-title-md fw-bold text-primary font-monospace">
                  #{order.code}
                </span>
              </div>
              <span className="text-outline-variant d-none d-sm-inline">•</span>
              <div className="nx-body-sm text-on-surface-variant">
                Đặt ngày: <span className="fw-semibold text-on-surface">{order.date}</span>
              </div>
              {ship?.address ? (
                <>
                  <span className="text-outline-variant d-none d-md-inline">•</span>
                  <div
                    className="nx-body-sm text-on-surface-variant text-truncate d-none d-md-block"
                    style={{ maxWidth: 280 }}
                    title={ship.address}
                  >
                    Giao tới: <span className="fw-medium text-on-surface">{ship.address}</span>
                  </div>
                </>
              ) : null}
            </div>
            <div
              className={`d-inline-flex align-items-center gap-1 px-3 py-1 rounded-pill nx-label-md fw-bold ${meta.badgeClass}`}
            >
              <span
                className="material-symbols-outlined nx-icon-16"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                {meta.icon}
              </span>
              <span>{meta.label}</span>
            </div>
          </div>

          {/* Order Items */}
          <div className="p-3 p-md-4 nx-space-y-3">
            {(order.items || []).map((item, idx) => {
              const matched = matchOrderItemProduct(catalog, item);
              return (
                <div
                  key={`${order.code}-item-${idx}`}
                  className={`d-flex flex-column flex-sm-row gap-3 align-items-start ${
                    idx > 0 ? "pt-3 border-top border-surface" : ""
                  }`}
                >
                  <div
                    className="nx-box-20 rounded-4 bg-surface-low flex-shrink-0 p-1 border border-surface overflow-hidden d-flex align-items-center justify-content-center"
                    style={{ cursor: "pointer" }}
                    onClick={() => handleNavigateProduct(item)}
                  >
                    {matched?.imageUrl ? (
                      <img
                        loading="lazy"
                        alt={item.name}
                        className="w-100 h-100 nx-object-contain rounded-3"
                        src={matched.imageUrl}
                      />
                    ) : (
                      <span
                        className="material-symbols-outlined text-outline"
                        style={{ fontSize: 34 }}
                      >
                        devices
                      </span>
                    )}
                  </div>
                  <div className="flex-grow-1 nx-min-w-0 w-100">
                    <div className="d-flex flex-column flex-md-row align-items-md-start justify-content-between gap-2">
                      <div>
                        <div className="d-flex align-items-center gap-2 mb-1">
                          <span className="bg-primary-soft text-primary nx-label-sm fw-bold px-2 py-1 rounded-2">
                            {matched?.brand || "NEXUS CHÍNH HÃNG"}
                          </span>
                          <span className="text-on-surface-variant nx-icon-14">
                            Bảo hành 24 tháng
                          </span>
                        </div>
                        <h3
                          className="nx-font-display nx-title-md fw-bold text-on-surface nx-hover-primary nx-transition nx-cursor-pointer lh-sm mb-1"
                          onClick={() => handleNavigateProduct(item)}
                        >
                          {item.name}
                        </h3>
                        {item.variant ? (
                          <p className="nx-body-sm text-on-surface-variant mb-0">{item.variant}</p>
                        ) : null}
                      </div>
                      <div className="text-md-end flex-shrink-0">
                        <p className="nx-font-display nx-price-card text-on-surface fw-bold mb-0">
                          {formatVND(item.price * (item.qty || 1))}
                        </p>
                        <p className="nx-body-sm text-on-surface-variant mb-0">
                          SL: {String(item.qty || 1).padStart(2, "0")}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Footer: Payment, Total & Action Buttons */}
            <div className="pt-3 border-top border-surface d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
              <div className="d-flex flex-wrap align-items-center gap-2 nx-fs-xs text-on-surface-variant">
                <span className="material-symbols-outlined nx-icon-18 text-outline">
                  credit_card
                </span>
                <span>
                  Thanh toán qua:{" "}
                  <strong className="text-on-surface fw-semibold">
                    {getPaymentLabel(order.paymentMethod)}
                  </strong>
                </span>
                <span className="text-outline-variant">•</span>
                {order.voucherDiscount && order.voucherDiscount > 0 ? (
                  <>
                    <span className="px-2 py-1 rounded-pill bg-success-subtle text-success fw-bold">
                      Voucher{order.voucherCode ? ` ${order.voucherCode}` : ""}: -
                      {formatVND(order.voucherDiscount)}
                    </span>
                    <span className="text-outline-variant">•</span>
                  </>
                ) : null}
                <span>
                  Tổng tiền:{" "}
                  <strong className="nx-font-display nx-price-card text-primary fw-bold">
                    {formatVND(order.total)}
                  </strong>
                </span>
              </div>
              <div className="d-flex flex-wrap align-items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenDetailModal(order)}
                  className="px-3 py-1 rounded-3 border border-outline-variant bg-transparent nx-hover-bg-container nx-label-md text-on-surface fw-semibold nx-transition d-flex align-items-center gap-1"
                >
                  <span className="material-symbols-outlined nx-icon-16">visibility</span>
                  Xem chi tiết
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigate(`${ROUTES.ORDER_TRACKING}?code=${encodeURIComponent(order.code)}`)
                  }
                  className="px-3 py-1 rounded-3 border border-outline-variant bg-transparent nx-hover-primary nx-label-md text-on-surface fw-semibold nx-transition d-flex align-items-center gap-1"
                >
                  <span className="material-symbols-outlined nx-icon-16">local_shipping</span>
                  Theo dõi đơn
                </button>
                {canCancel ? (
                  <button
                    type="button"
                    onClick={() => {
                      cancelOrder(order.code);
                      toast(`Đã hủy đơn hàng #${order.code}`, "info");
                    }}
                    className="px-3 py-1 rounded-3 border border-danger-subtle bg-transparent text-danger nx-label-md fw-semibold nx-transition d-flex align-items-center gap-1"
                  >
                    <span className="material-symbols-outlined nx-icon-16">cancel</span>
                    Hủy đơn
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => handleReorder(order)}
                  className="px-3 py-1 rounded-3 bg-primary text-on-primary nx-label-md fw-bold nx-transition shadow-xs nx-hover-lift d-flex align-items-center gap-1 border-0"
                >
                  <span className="material-symbols-outlined nx-icon-16">shopping_cart</span>
                  Mua lại
                </button>
              </div>
            </div>
          </div>
        </article>
      );
    });
  };

  return (
    <MainLayout title="Lịch Sử Mua Hàng & Giao Hàng | NEXUS TECH">
      <TemplateMount
        html={orderHistoryTemplate}
        accountSidebarKey="lich-su-mua-hang"
        onMount={onMount}
      />
      {tabsSlot ? createPortal(renderStatusTabs(), tabsSlot) : null}
      {listSlot ? createPortal(renderOrderList(), listSlot) : null}
    </MainLayout>
  );
};

// ============================================================================
// 3. ORDER TRACKING PAGE (/account/orders)
// ============================================================================
export const OrderTrackingPage: React.FC = () => {
  const { state, addToCart, cancelOrder, toast } = useApp();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const sharedMount = useSharedAccountActions();
  const catalog = useProductCatalog();

  const codeParam = (searchParams.get("code") || "").replace(/^#/, "").trim();
  const [activeTab, setActiveTab] = useState<StatusBucket>("all");
  const [tabsSlot, setTabsSlot] = useState<HTMLElement | null>(null);
  const [trackingSlot, setTrackingSlot] = useState<HTMLElement | null>(null);
  const [recentSlot, setRecentSlot] = useState<HTMLElement | null>(null);
  const rootRef = useRef<HTMLElement | null>(null);

  const activeOrder = useMemo(() => {
    if (codeParam) {
      const found = state.orders.find(
        (o) => o.code.toLowerCase() === codeParam.toLowerCase()
      );
      if (found) return found;
    }
    return state.lastOrder || state.orders[0] || null;
  }, [codeParam, state.lastOrder, state.orders]);

  const counts = useMemo(() => {
    const res: Record<StatusBucket, number> = {
      all: state.orders.length,
      pending: 0,
      shipping: 0,
      delivered: 0,
      cancelled: 0
    };
    state.orders.forEach((o) => {
      res[getStatusBucket(o.status)] += 1;
    });
    return res;
  }, [state.orders]);

  const filteredRecentOrders = useMemo(
    () =>
      state.orders.filter(
        (o) => activeTab === "all" || getStatusBucket(o.status) === activeTab
      ),
    [activeTab, state.orders]
  );

  const handleNavigateProduct = useCallback(
    (item: OrderItemSummary) => {
      const matched = matchOrderItemProduct(catalog, item);
      if (matched) {
        navigate(
          `${ROUTES.PRODUCT_DETAIL}?id=${matched.id}&slug=${encodeURIComponent(matched.slug)}`
        );
      } else if (item.id) {
        navigate(`${ROUTES.PRODUCT_DETAIL}?id=${encodeURIComponent(item.id)}`);
      } else {
        navigate(ROUTES.PRODUCTS);
      }
    },
    [catalog, navigate]
  );

  const handleReorder = useCallback(
    (order: OrderRecord) => {
      order.items.forEach((item) => {
        const matched = matchOrderItemProduct(catalog, item);
        addToCart({
          id: matched ? String(matched.id) : item.id,
          name: matched?.name || item.name,
          variant: item.variant || matched?.specs?.[0] || "Chính hãng VN/A",
          price: matched?.price ?? item.price,
          originalPrice: matched?.originalPrice ?? item.price,
          qty: item.qty || 1
        });
      });
      toast(`Đã thêm sản phẩm từ đơn #${order.code} vào giỏ hàng!`, "success");
      navigate(ROUTES.CART);
    },
    [addToCart, catalog, navigate, toast]
  );

  const ordersRef = useRef(state.orders);
  ordersRef.current = state.orders;

  const onMount = useCallback(
    (root: HTMLElement) => {
      rootRef.current = root;
      sharedMount(root);

      const statusTabsEl = root.querySelector<HTMLElement>("#orderStatusTabs");
      if (statusTabsEl) {
        statusTabsEl.innerHTML = "";
        setTabsSlot(statusTabsEl);
      }

      const sections = root.querySelectorAll<HTMLElement>(
        ".flex-grow-1.w-100.nx-min-w-0 > section"
      );
      if (sections[0]) {
        const innerBody = sections[0].querySelector<HTMLElement>(":scope > .p-4");
        if (innerBody) {
          innerBody.innerHTML = "";
          setTrackingSlot(innerBody);
        }
      }
      if (sections[1]) {
        const recentList = sections[1].querySelector<HTMLElement>(":scope > .nx-space-y-3");
        if (recentList) {
          recentList.innerHTML = "";
          setRecentSlot(recentList);
        }
        const allLinkSpan = sections[1].querySelector<HTMLElement>(
          'a[data-path="lich-su-mua-hang"] span:first-child'
        );
        if (allLinkSpan) {
          allLinkSpan.textContent = `Xem toàn bộ ${ordersRef.current.length} đơn hàng`;
        }
      }

      // Wire #orderSearchInput to look up orders in state.orders
      const orderSearch = root.querySelector<HTMLInputElement>("#orderSearchInput");
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key !== "Enter" || !orderSearch) return;
        const q = orderSearch.value.replace(/^#/, "").trim().toLowerCase();
        if (!q) return;
        const found = ordersRef.current.find(
          (o) =>
            o.code.toLowerCase().includes(q) ||
            o.items.some((i) => i.name.toLowerCase().includes(q))
        );
        if (found) {
          setSearchParams({ code: found.code });
          toast(`Đang hiển thị đơn hàng #${found.code}`, "success");
        } else {
          toast(`Không tìm thấy đơn hàng khớp "${orderSearch.value.trim()}"`, "warning");
        }
      };
      orderSearch?.addEventListener("keydown", onKeyDown);

      return () => {
        orderSearch?.removeEventListener("keydown", onKeyDown);
        rootRef.current = null;
        setTabsSlot(null);
        setTrackingSlot(null);
        setRecentSlot(null);
      };
    },
    [setSearchParams, sharedMount, toast]
  );

  const renderStatusTabs = () => {
    const tabs: Array<{ key: StatusBucket; label: string }> = [
      { key: "all", label: "Tất cả" },
      { key: "pending", label: "Chờ xác nhận" },
      { key: "shipping", label: "Đang giao hàng" },
      { key: "delivered", label: "Đã giao" },
      { key: "cancelled", label: "Đã hủy" }
    ];
    return tabs.map((tab) => {
      const isActive = activeTab === tab.key;
      return (
        <button
          key={tab.key}
          type="button"
          onClick={() => setActiveTab(tab.key)}
          className={`order-tab-btn px-3 py-1 rounded-pill nx-label-md nx-transition border-0 d-inline-flex align-items-center gap-1 ${
            isActive
              ? "active bg-primary text-on-primary fw-bold shadow-sm"
              : "text-on-surface-variant bg-surface-low nx-hover-bg-high"
          }`}
        >
          <span>{tab.label}</span>
          <span
            className={`px-2 rounded-pill nx-label-sm fw-bold ${
              isActive ? "bg-white text-primary" : "bg-surface-container text-on-surface"
            }`}
          >
            {counts[tab.key]}
          </span>
        </button>
      );
    });
  };

  const renderActiveTracking = () => {
    if (!activeOrder) {
      return (
        <div className="text-center py-4">
          <p className="nx-body-md text-on-surface-variant mb-3">
            Bạn chưa có đơn hàng nào để theo dõi.
          </p>
          <button
            type="button"
            className="px-4 py-2 rounded-3 bg-primary text-on-primary nx-label-md fw-bold border-0"
            onClick={() => navigate(ROUTES.PRODUCTS)}
          >
            Khám phá sản phẩm
          </button>
        </div>
      );
    }

    const meta = getStatusMeta(activeOrder.status);
    const bucket = getStatusBucket(activeOrder.status);
    const ship = activeOrder.shipping || state.shipping;
    const totalQty = activeOrder.items.reduce((s, i) => s + (i.qty || 1), 0);
    const itemsSubtotal = activeOrder.items.reduce((s, i) => s + i.price * (i.qty || 1), 0);
    const canCancel = bucket === "pending" || bucket === "shipping";

    const steps = [
      { icon: "check", title: "Đã đặt hàng", sub: activeOrder.date },
      { icon: "inventory_2", title: "Xác nhận & KCS", sub: "Kho NEXUS" },
      { icon: "local_shipping", title: "Bàn giao Express", sub: "Xuất kho 2H" },
      { icon: "moped", title: "Đang giao đến bạn", sub: "Giao tận nơi" },
      { icon: "home_pin", title: "Giao hoàn tất", sub: "Đã nhận hàng" }
    ];
    const progressPct =
      bucket === "cancelled"
        ? 0
        : Math.min(100, Math.round(((meta.stepIndex - 1) / (steps.length - 1)) * 100));

    return (
      <>
        {/* Order Header */}
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 bg-surface-low p-3 rounded-4">
          <div>
            <div className="d-flex align-items-center gap-2 flex-wrap">
              <span
                className="nx-font-display nx-headline-sm fw-bold text-on-surface font-monospace"
                id="tracking-active-code"
              >
                #{activeOrder.code}
              </span>
              <span
                className={`d-inline-flex align-items-center gap-1 px-2 py-1 rounded-pill nx-label-sm fw-bold ${meta.badgeClass}`}
              >
                <span className="material-symbols-outlined nx-icon-14">{meta.icon}</span>
                <span>{meta.label}</span>
              </span>
            </div>
            <p className="nx-body-sm text-on-surface-variant mt-1 mb-0">
              Ngày đặt hàng: <strong className="text-on-surface">{activeOrder.date}</strong> •
              Phương thức:{" "}
              <span className="text-primary fw-semibold">
                {getPaymentLabel(activeOrder.paymentMethod)}
              </span>
            </p>
          </div>
          <div className="bg-surface-lowest p-3 rounded-3 shadow-sm d-flex align-items-center gap-3 flex-shrink-0">
            <div className="nx-box-10 rounded-pill bg-secondary-soft text-secondary d-flex align-items-center justify-content-center flex-shrink-0">
              <span className="material-symbols-outlined nx-icon-24">electric_bolt</span>
            </div>
            <div>
              <p className="nx-label-sm text-on-surface-variant text-uppercase mb-0">
                Tổng giá trị đơn
              </p>
              <p className="nx-font-display nx-title-md text-secondary fw-bold mb-0">
                {formatVND(activeOrder.total)}
              </p>
            </div>
          </div>
        </div>

        {/* Timeline Stepper */}
        {bucket === "cancelled" ? (
          <div className="alert alert-danger rounded-4 mb-0 d-flex align-items-center gap-2 small">
            <span className="material-symbols-outlined nx-icon-20">cancel</span>
            <span>
              Đơn hàng <strong>#{activeOrder.code}</strong> đã được hủy. Bạn có thể bấm{" "}
              <strong>Mua lại</strong> bất cứ lúc nào.
            </span>
          </div>
        ) : (
          <div className="nx-space-y-3">
            <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
              <h3 className="nx-font-display nx-title-md text-on-surface d-flex align-items-center gap-2 mb-0">
                <span className="material-symbols-outlined text-primary nx-icon-20">near_me</span>
                Hành trình giao hàng
              </h3>
              <span className="nx-label-sm text-primary fw-semibold bg-primary-soft px-2 py-1 rounded-pill">
                NEXUS Express 2H
              </span>
            </div>
            <div className="position-relative py-2">
              <div
                className="position-absolute bg-surface-high rounded-pill d-none d-md-block"
                style={{ top: 27, left: "10%", right: "10%", height: 3 }}
              >
                <div
                  className="h-100 bg-primary rounded-pill nx-transition"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="d-grid nx-cols-1 nx-cols-md-5 gap-3 position-relative z-1">
                {steps.map((st, idx) => {
                  const stepNum = idx + 1;
                  const done = stepNum < meta.stepIndex;
                  const current = stepNum === meta.stepIndex;
                  return (
                    <div
                      key={st.title}
                      className={`d-flex flex-md-column align-items-center gap-3 gap-md-2 ${
                        !done && !current ? "opacity-50" : ""
                      }`}
                    >
                      <div
                        className={`nx-box-10 rounded-pill d-flex align-items-center justify-content-center shadow-sm flex-shrink-0 ${
                          done
                            ? "bg-primary text-on-primary"
                            : current
                            ? "bg-secondary text-on-primary"
                            : "bg-surface-high text-on-surface-variant"
                        }`}
                      >
                        <span className="material-symbols-outlined nx-icon-20">{st.icon}</span>
                      </div>
                      <div className="text-start text-md-center">
                        <p
                          className={`nx-label-md fw-bold mb-0 ${
                            current ? "text-secondary" : "text-on-surface"
                          }`}
                        >
                          {st.title}
                        </p>
                        <p className="nx-label-sm text-outline mb-0">{st.sub}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Shipping Recipient */}
        {ship ? (
          <div className="bg-surface-low rounded-4 p-3 d-flex align-items-start gap-3">
            <span className="material-symbols-outlined text-primary nx-icon-22 flex-shrink-0 mt-1">
              pin_drop
            </span>
            <div className="nx-space-y-1">
              <p className="nx-label-md text-on-surface fw-bold mb-0">Địa chỉ nhận hàng:</p>
              <p className="nx-body-md text-on-surface fw-semibold mb-0">
                {ship.fullName} • {ship.phone}
              </p>
              <p className="nx-body-sm text-on-surface-variant mb-0">{ship.address}</p>
            </div>
          </div>
        ) : null}

        {/* Items in Active Order */}
        <div className="nx-space-y-3">
          <h4 className="nx-font-display nx-title-md text-on-surface d-flex align-items-center justify-content-between mb-0">
            <span>Danh sách sản phẩm trong đơn ({totalQty} sản phẩm)</span>
            <span className="nx-label-sm text-outline font-monospace">#{activeOrder.code}</span>
          </h4>
          <div className="nx-space-y-2">
            {activeOrder.items.map((item, idx) => {
              const matched = matchOrderItemProduct(catalog, item);
              return (
                <div
                  key={`${activeOrder.code}-track-item-${idx}`}
                  className="d-flex align-items-center gap-3 bg-surface-low p-3 rounded-4 nx-hover-bg-container nx-transition"
                  style={{ cursor: "pointer" }}
                  onClick={() => handleNavigateProduct(item)}
                >
                  <div className="nx-box-16 rounded-3 overflow-hidden bg-surface-lowest flex-shrink-0 shadow-sm d-flex align-items-center justify-content-center p-1">
                    {matched?.imageUrl ? (
                      <img
                        loading="lazy"
                        alt={item.name}
                        className="w-100 h-100 nx-object-contain"
                        src={matched.imageUrl}
                      />
                    ) : (
                      <span className="material-symbols-outlined text-outline nx-icon-24">
                        devices
                      </span>
                    )}
                  </div>
                  <div className="flex-grow-1 nx-min-w-0">
                    <h5 className="nx-font-display nx-title-md text-on-surface fw-bold text-truncate mb-0">
                      {item.name}
                    </h5>
                    {item.variant ? (
                      <p className="nx-body-sm text-on-surface-variant mb-0 text-truncate">
                        {item.variant}
                      </p>
                    ) : null}
                  </div>
                  <div className="text-end flex-shrink-0">
                    <p className="nx-font-display nx-price-card mb-0">
                      {formatVND(item.price * (item.qty || 1))}
                    </p>
                    <p className="nx-body-sm text-outline mb-0">
                      SL: {String(item.qty || 1).padStart(2, "0")}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cost Summary & Actions */}
        <div className="pt-3 border-top border-surface d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-3">
          {(() => {
            const subtotal = activeOrder.subtotal ?? itemsSubtotal;
            const shippingFee = activeOrder.shippingFee ?? 0;
            const vatFee =
              activeOrder.vatFee ?? (ship?.vatEnabled ? ship?.vatFee ?? 0 : 0);
            const voucherDiscount =
              activeOrder.voucherDiscount ??
              Math.max(0, subtotal + shippingFee + vatFee - activeOrder.total);
            return (
              <div className="nx-space-y-1 nx-body-sm text-on-surface-variant">
                <p className="mb-0">
                  Tạm tính:{" "}
                  <span className="fw-semibold text-on-surface">{formatVND(subtotal)}</span>
                </p>
                {voucherDiscount > 0 ? (
                  <p className="mb-0 text-success fw-semibold">
                    Giảm giá Voucher
                    {activeOrder.voucherCode ? ` (${activeOrder.voucherCode})` : ""}:{" "}
                    <span className="fw-bold">-{formatVND(voucherDiscount)}</span>
                  </p>
                ) : null}
                <p className="mb-0">
                  Phí vận chuyển:{" "}
                  <span className="text-primary fw-semibold">
                    {shippingFee > 0 ? formatVND(shippingFee) : "MIỄN PHÍ"}
                  </span>
                </p>
                {vatFee > 0 ? (
                  <p className="mb-0">
                    Thuế VAT (10%):{" "}
                    <span className="fw-semibold text-on-surface">+{formatVND(vatFee)}</span>
                  </p>
                ) : null}
                <p className="nx-headline-sm nx-font-display text-on-surface fw-bold pt-1 mb-0">
                  Tổng thanh toán:{" "}
                  <span style={{ color: "#ea580c" }}>{formatVND(activeOrder.total)}</span>
                </p>
              </div>
            );
          })()}
          <div className="d-flex flex-wrap align-items-center gap-2">
            <button
              type="button"
              onClick={() => toast(`Đang tải xuống hóa đơn VAT #${activeOrder.code}.pdf...`, "success")}
              className="d-inline-flex align-items-center gap-1 bg-surface-low border border-outline-variant nx-hover-bg-high text-on-surface px-3 py-2 rounded-3 nx-label-md fw-semibold nx-transition"
            >
              <span className="material-symbols-outlined nx-icon-18 text-primary">
                receipt_long
              </span>
              <span>Tải hóa đơn VAT</span>
            </button>
            {canCancel ? (
              <button
                type="button"
                onClick={() => {
                  cancelOrder(activeOrder.code);
                  toast(`Đã hủy đơn hàng #${activeOrder.code}`, "info");
                }}
                className="d-inline-flex align-items-center gap-1 bg-surface-low border border-danger-subtle text-danger px-3 py-2 rounded-3 nx-label-md fw-semibold nx-transition"
              >
                <span className="material-symbols-outlined nx-icon-18">cancel</span>
                <span>Hủy đơn</span>
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => handleReorder(activeOrder)}
              className="d-inline-flex align-items-center gap-1 bg-primary text-on-primary px-3 py-2 rounded-3 nx-label-md fw-bold nx-transition border-0"
            >
              <span className="material-symbols-outlined nx-icon-18">shopping_cart</span>
              <span>Mua lại</span>
            </button>
          </div>
        </div>
      </>
    );
  };

  const renderRecentOrders = () => {
    if (filteredRecentOrders.length === 0) {
      return (
        <div className="bg-surface-lowest rounded-4 p-4 shadow-sm text-center text-on-surface-variant small">
          Không có đơn hàng nào ở trạng thái này.
        </div>
      );
    }

    return filteredRecentOrders.map((order) => {
      const meta = getStatusMeta(order.status);
      const isSelected = activeOrder?.code === order.code;
      const firstItem = order.items[0];
      const matched = firstItem ? matchOrderItemProduct(catalog, firstItem) : undefined;
      const totalQty = order.items.reduce((s, i) => s + (i.qty || 1), 0);

      return (
        <div
          key={`recent-${order.code}`}
          className={`bg-surface-lowest rounded-4 p-3 shadow-sm nx-space-y-3 nx-hover-lift nx-transition ${
            isSelected ? "border border-primary" : ""
          }`}
        >
          <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between pb-2 gap-2">
            <div className="d-flex align-items-center gap-3">
              <span className="nx-font-display nx-title-md fw-bold text-on-surface font-monospace">
                #{order.code}
              </span>
              <span className="bg-surface-container text-outline nx-label-sm px-2 py-1 rounded-2">
                Đặt ngày {order.date}
              </span>
            </div>
            <span className={`px-2 py-1 rounded-pill nx-label-sm fw-bold ${meta.badgeClass}`}>
              {meta.label}
            </span>
          </div>

          <div className="d-flex align-items-center gap-3 py-1">
            <div className="nx-box-16 rounded-3 bg-surface-low flex-shrink-0 d-flex align-items-center justify-content-center p-1">
              {matched?.imageUrl ? (
                <img
                  loading="lazy"
                  alt={firstItem?.name || order.code}
                  className="w-100 h-100 nx-object-contain"
                  src={matched.imageUrl}
                />
              ) : (
                <span className="material-symbols-outlined text-outline nx-icon-24">devices</span>
              )}
            </div>
            <div className="flex-grow-1 nx-min-w-0">
              <h4 className="nx-font-display nx-title-md text-on-surface text-truncate mb-0">
                {firstItem?.name || "Đơn hàng NEXUS TECH"}
                {order.items.length > 1 ? ` (+${order.items.length - 1} sản phẩm khác)` : ""}
              </h4>
              <p className="nx-body-sm text-on-surface-variant mb-0">
                {getPaymentLabel(order.paymentMethod)} • Tổng {totalQty} sản phẩm
              </p>
            </div>
            <div className="text-end flex-shrink-0">
              <p className="nx-font-display nx-price-card text-on-surface mb-0">
                {formatVND(order.total)}
              </p>
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-center justify-content-end gap-2 pt-2 border-top border-surface">
            <button
              type="button"
              onClick={() => {
                setSearchParams({ code: order.code });
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="px-3 py-1 rounded-3 bg-surface-high text-on-surface nx-label-md nx-transition border-0"
            >
              Xem vận đơn này
            </button>
            <button
              type="button"
              onClick={() => handleReorder(order)}
              className="px-3 py-1 rounded-3 bg-primary-fixed text-on-primary-fixed nx-label-md fw-bold nx-transition border-0"
            >
              Mua lại đơn này
            </button>
          </div>
        </div>
      );
    });
  };

  return (
    <MainLayout title="Tra Cứu & Theo Dõi Đơn Hàng | NEXUS TECH">
      <TemplateMount
        html={orderTrackingTemplate}
        accountSidebarKey="tra-cuu-don-hang"
        onMount={onMount}
      />
      {tabsSlot ? createPortal(renderStatusTabs(), tabsSlot) : null}
      {trackingSlot ? createPortal(renderActiveTracking(), trackingSlot) : null}
      {recentSlot ? createPortal(renderRecentOrders(), recentSlot) : null}
    </MainLayout>
  );
};

// ============================================================================
// 4. ADDRESS BOOK PAGE (/account/addresses)
// ============================================================================
export const AddressBookPage: React.FC = () => {
  const { state, removeAddress, setDefaultAddress, toast } = useApp();
  const sharedMount = useSharedAccountActions();
  const rootRef = useRef<HTMLElement | null>(null);
  const [listSlot, setListSlot] = useState<HTMLElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const statValues = root.querySelectorAll<HTMLElement>(
      ".d-grid.nx-cols-1.nx-cols-md-3 .nx-font-display.nx-title-md"
    );
    if (statValues[0]) {
      statValues[0].textContent = `${state.addresses.length} địa chỉ`;
    }
    if (statValues[1]) {
      const defCount = state.addresses.filter((a) => a.isDefault).length;
      statValues[1].textContent = `${defCount} địa chỉ mặc định`;
    }
  }, [listSlot, state.addresses]);

  const onMount = useCallback(
    (root: HTMLElement) => {
      rootRef.current = root;
      sharedMount(root);

      const firstArticle = root.querySelector<HTMLElement>("main article");
      const container = firstArticle?.parentElement;
      if (container) {
        container.innerHTML = "";
        setListSlot(container);
      }

      return () => {
        rootRef.current = null;
        setListSlot(null);
      };
    },
    [sharedMount]
  );

  const renderAddressList = () => {
    if (state.addresses.length === 0) {
      return (
        <div className="bg-surface-lowest rounded-4 p-5 shadow-sm text-center d-flex flex-column align-items-center gap-3">
          <span className="material-symbols-outlined text-outline" style={{ fontSize: 48 }}>
            location_off
          </span>
          <div>
            <h3 className="nx-font-display nx-title-lg fw-bold text-on-surface mb-1">
              Chưa có địa chỉ nhận hàng nào
            </h3>
            <p className="nx-body-sm text-on-surface-variant mb-0">
              Bấm &quot;Thêm địa chỉ mới&quot; ở góc trên để lưu địa chỉ giao hàng của bạn vào hệ thống.
            </p>
          </div>
        </div>
      );
    }

    return state.addresses.map((addr) => (
      <article
        key={addr.id}
        className={`bg-surface-lowest rounded-4 p-4 shadow-sm position-relative nx-transition ${
          addr.isDefault ? "nx-option-card active" : "nx-hover-lift"
        }`}
      >
        <div className="d-flex flex-column flex-sm-row align-items-sm-start justify-content-between gap-3">
          <div className="d-flex align-items-center gap-3 flex-wrap">
            <span className="nx-font-display nx-title-lg fw-bold text-on-surface">{addr.name}</span>
            <span className="nx-body-md text-on-surface-variant fw-medium">{addr.phone}</span>
            {addr.isDefault ? (
              <span className="bg-primary text-on-primary nx-label-sm fw-bold text-uppercase px-2 py-1 rounded-pill shadow-sm d-flex align-items-center gap-1">
                <span
                  className="material-symbols-outlined nx-icon-14"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  check_circle
                </span>
                MẶC ĐỊNH
              </span>
            ) : null}
            <span className="bg-surface-high text-on-surface nx-label-sm fw-semibold px-2 py-1 rounded-pill d-flex align-items-center gap-1">
              <span className="material-symbols-outlined nx-icon-14">home</span>
              {addr.label || "Nhà riêng"}
            </span>
          </div>
          <div className="d-flex align-items-center gap-1">
            <button
              type="button"
              title="Xóa địa chỉ"
              aria-label={`Xóa địa chỉ ${addr.name}`}
              className="p-2 text-on-surface-variant nx-hover-danger rounded-3 nx-transition border-0 bg-transparent"
              onClick={async () => {
                try {
                  await removeAddress(addr.id);
                  toast("Đã xóa địa chỉ khỏi sổ địa chỉ nhận hàng", "info");
                } catch (err) {
                  toast(
                    err instanceof ApiError ? err.message : "Không thể xóa địa chỉ.",
                    "warning"
                  );
                }
              }}
            >
              <span className="material-symbols-outlined nx-icon-20">delete</span>
            </button>
          </div>
        </div>

        <div className="mt-3 text-on-surface nx-body-lg fw-medium lh-base">{addr.address}</div>

        <div className="mt-3 pt-3 border-top border-surface d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
          <div className="d-inline-flex align-items-center gap-1 text-primary bg-primary-soft px-3 py-1 rounded-pill nx-label-sm fw-bold nx-w-max">
            <span
              className="material-symbols-outlined nx-icon-16"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              flash_on
            </span>
            <span>Đủ điều kiện giao hỏa tốc NEXUS Express 2H</span>
          </div>
          <div className="d-flex align-items-center gap-2">
            {addr.isDefault ? (
              <button
                type="button"
                className="bg-surface-container text-outline nx-label-md fw-semibold px-3 py-1 rounded-3 border-0"
                disabled
              >
                Đã là mặc định
              </button>
            ) : (
              <button
                type="button"
                className="bg-surface-low text-primary nx-label-md fw-bold px-3 py-1 rounded-3 nx-transition border-0"
                onClick={async () => {
                  try {
                    await setDefaultAddress(addr.id);
                    toast("Đã cập nhật địa chỉ mặc định!", "success");
                  } catch (err) {
                    toast(
                      err instanceof ApiError ? err.message : "Không thể đặt làm mặc định.",
                      "warning"
                    );
                  }
                }}
              >
                Thiết lập làm mặc định
              </button>
            )}
            <button
              type="button"
              className="bg-surface-low text-error nx-label-md fw-bold px-3 py-1 rounded-3 nx-transition border-0"
              onClick={async () => {
                try {
                  await removeAddress(addr.id);
                  toast("Đã xóa địa chỉ khỏi sổ địa chỉ nhận hàng", "info");
                } catch (err) {
                  toast(
                    err instanceof ApiError ? err.message : "Không thể xóa địa chỉ.",
                    "warning"
                  );
                }
              }}
            >
              Xóa
            </button>
          </div>
        </div>
      </article>
    ));
  };

  return (
    <MainLayout title="Sổ Địa Chỉ Nhận Hàng | NEXUS TECH">
      <TemplateMount html={addressBookTemplate} accountSidebarKey="so-dia-chi" onMount={onMount} />
      {listSlot ? createPortal(renderAddressList(), listSlot) : null}
    </MainLayout>
  );
};
