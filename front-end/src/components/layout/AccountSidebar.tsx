import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { getMembershipTier, useApp } from "../../context/AppContext";
import { ROUTES } from "../../routes/routes";

interface AccountSidebarProps {
  activeKey: string;
}

const BASE_SIDEBAR_LINKS = [
  { key: "tai-khoan", to: ROUTES.ACCOUNT, icon: "space_dashboard", label: "Tổng quan tài khoản" },
  {
    key: "tra-cuu-don-hang",
    to: ROUTES.ORDER_TRACKING,
    icon: "local_shipping",
    label: "Đơn hàng & Vận chuyển",
    badgeCls: "bg-secondary text-on-secondary"
  },
  {
    key: "lich-su-mua-hang",
    to: ROUTES.ORDER_HISTORY,
    icon: "receipt_long",
    label: "Lịch sử mua hàng",
    badgeCls: "bg-surface-high text-on-surface"
  },
  {
    key: "so-dia-chi",
    to: ROUTES.ADDRESS_BOOK,
    icon: "location_on",
    label: "Sổ địa chỉ nhận hàng",
    badgeCls: "bg-surface-high text-on-surface"
  },
  { key: "thanh-toan", to: ROUTES.CHECKOUT_SHIPPING, icon: "credit_card", label: "Thẻ & Thanh toán" },
  {
    key: "e-warranty",
    to: ROUTES.ORDER_TRACKING,
    icon: "verified_user",
    iconCls: "text-primary",
    label: "Tra cứu e-Warranty",
    badge: "e-Care",
    badgeCls: "bg-primary-fixed text-on-primary-fixed rounded-2"
  },
  {
    key: "voucher",
    to: ROUTES.PRODUCTS,
    icon: "confirmation_number",
    iconCls: "text-secondary",
    label: "Ưu đãi & Voucher",
    badge: "4",
    badgeCls: "bg-secondary-soft text-secondary"
  },
  { key: "security", to: ROUTES.ACCOUNT, icon: "shield_person", label: "Bảo mật & Passkey 2FA" }
];

export const AccountSidebar: React.FC<AccountSidebarProps> = ({ activeKey }) => {
  const { state, logoutUser, openVoucherModal, toast } = useApp();
  const navigate = useNavigate();

  const displayName = state.user?.name || "Thành viên NEXUS";
  const displayEmail = state.user?.email || state.user?.phone || "";

  const activeOrdersCount = state.orders.filter((o) => {
    const s = (o.status || "").toLowerCase();
    return !s.includes("hủy") && !s.includes("đã giao") && !s.includes("hoàn tất");
  }).length;

  const totalSpent = state.orders
    .filter((o) => !(o.status || "").toLowerCase().includes("hủy"))
    .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

  const rewardPoints = Math.floor(totalSpent / 100000);
  const membershipTier = getMembershipTier(totalSpent);

  const sidebarLinks = BASE_SIDEBAR_LINKS.map((item) => {
    if (item.key === "tra-cuu-don-hang") {
      return { ...item, badge: activeOrdersCount > 0 ? String(activeOrdersCount) : undefined };
    }
    if (item.key === "lich-su-mua-hang") {
      return { ...item, badge: state.orders.length > 0 ? String(state.orders.length) : undefined };
    }
    if (item.key === "so-dia-chi") {
      return {
        ...item,
        badge: state.addresses.length > 0 ? String(state.addresses.length) : undefined
      };
    }
    return item;
  });

  const handleLogout = () => {
    logoutUser();
    toast("Đã đăng xuất khỏi tài khoản NEXUS TECH", "info");
    navigate(`${ROUTES.LOGIN}?logged_out=1`);
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div className="nx-hero-navy rounded-4 p-4 shadow position-relative overflow-hidden">
        <div className="position-relative z-1">
          <div className="d-flex align-items-center gap-3 mb-3">
            <div className="position-relative flex-shrink-0">
              <div
                className="nx-box-14 rounded-pill overflow-hidden shadow-sm"
                style={{ border: "2px solid rgba(56, 189, 248, 0.55)" }}
              >
                <img
                  alt={displayName}
                  className="w-100 h-100 nx-object-cover"
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBTMQPDQenMp47t9XHS7PlJowdzLx1GNXy1wyn3MEfiYXm9ejkgnqogEQVVSaqHZ6haRDqu_Q6sxZK0nU3ncxiF7txIkuy52pNqxlMRpMyQrqTykDTYhnbPVFfqDF7awcbwIrjKAWGJrKGWFwHlxu-dLH2vreRKe0RRjwvfgDe0ECud-14-4m_eXZ0vTMplYWCT_uXzWzHJ02ias9C_q4-0_zYcghK4oT1cNhibOQ"
                />
              </div>
              <div
                className="position-absolute bottom-0 end-0 bg-secondary text-white rounded-pill p-1 shadow-sm"
                title="VIP Elite Tier 3"
              >
                <span
                  className="material-symbols-outlined nx-icon-14 d-block"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  workspace_premium
                </span>
              </div>
            </div>
            <div className="flex-grow-1 nx-min-w-0">
              <h2
                className="nx-font-display nx-title-md fw-bold text-white text-truncate mb-0"
                id="acc-user-name"
                style={{ color: "#ffffff" }}
              >
                {displayName}
              </h2>
              <p
                className="nx-body-sm text-truncate mb-1"
                id="acc-user-email"
                style={{ color: "rgba(226, 232, 240, 0.78)" }}
              >
                {displayEmail}
              </p>
              <span
                className="d-inline-flex align-items-center gap-1 px-2 py-1 rounded-pill nx-label-sm fw-bold"
                style={{
                  background: "rgba(249, 115, 22, 0.22)",
                  color: "#fdba74",
                  border: "1px solid rgba(253, 186, 116, 0.35)"
                }}
              >
                <span
                  className="material-symbols-outlined nx-icon-14"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  diamond
                </span>
                {membershipTier.name}
              </span>
            </div>
          </div>

          <div
            className="rounded-3 p-3 d-flex align-items-center justify-content-between gap-2"
            style={{
              background: "rgba(255, 255, 255, 0.08)",
              border: "1px solid rgba(56, 189, 248, 0.24)"
            }}
          >
            <div className="d-flex align-items-center gap-2">
              <span
                className="material-symbols-outlined nx-icon-20"
                style={{ color: "#38bdf8", fontVariationSettings: "'FILL' 1" }}
              >
                stars
              </span>
              <div>
                <p className="nx-label-sm mb-0" style={{ color: "rgba(226, 232, 240, 0.72)" }}>
                  NEXUS REWARDS
                </p>
                <p className="nx-font-display nx-title-md fw-bold text-white lh-sm mb-0">
                  {rewardPoints.toLocaleString("vi-VN")}{" "}
                  <span className="nx-label-md fw-normal" style={{ color: "#7dd3fc" }}>
                    pts
                  </span>
                </p>
              </div>
            </div>
            <button
              className="px-2 py-1 nx-label-sm fw-bold rounded-2 bg-primary text-white shadow-sm nx-transition flex-shrink-0"
              type="button"
              onClick={openVoucherModal}
            >
              Đổi quà
            </button>
          </div>
        </div>
      </div>

      <nav className="bg-surface-lowest rounded-4 p-2 shadow-sm border border-surface d-flex flex-column gap-1">
        {sidebarLinks.map((item) => {
          const isActive = item.key === activeKey;
          return (
            <Link
              key={item.key}
              to={item.to}
              className={`nx-acc-nav-link d-flex align-items-center justify-content-between gap-2 px-3 py-2 rounded-3 nx-transition text-decoration-none ${
                isActive
                  ? "bg-primary text-on-primary fw-bold shadow-sm"
                  : "text-on-surface-variant nx-hover-bg-container"
              }`}
            >
              <div className="d-flex align-items-center gap-3 nx-min-w-0">
                <span
                  className={`material-symbols-outlined nx-icon-20 flex-shrink-0 ${
                    !isActive && item.iconCls ? item.iconCls : ""
                  }`}
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                >
                  {item.icon}
                </span>
                <span className="nx-label-lg text-truncate">{item.label}</span>
              </div>
              {item.badge && (
                <span
                  className={`px-2 py-1 rounded-pill nx-label-sm fw-bold flex-shrink-0 text-nowrap ${
                    item.badgeCls || ""
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}

        <div className="my-1 border-top border-surface" />
        <button
          className="w-100 d-flex align-items-center gap-3 px-3 py-2 rounded-3 text-error nx-hover-bg-container nx-transition nx-label-lg fw-semibold text-start"
          type="button"
          onClick={handleLogout}
        >
          <span className="material-symbols-outlined nx-icon-20 flex-shrink-0">logout</span>
          <span>Đăng xuất tài khoản</span>
        </button>
      </nav>
    </div>
  );
};
