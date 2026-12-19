import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { ROUTES, resolveRoutePath } from "../../routes/routes";

export type HeaderVariant = "default" | "compact" | "minimal";

interface SiteHeaderProps {
  variant?: HeaderVariant;
}

const NAV_ITEMS = [
  { key: "dien-thoai", icon: "smartphone", label: "Điện thoại" },
  { key: "laptop", icon: "laptop_chromebook", label: "Laptop AI", badge: "HOT" },
  { key: "man-hinh", icon: "memory", label: "PC & Linh kiện" },
  { key: "man-hinh", icon: "desktop_windows", label: "Màn hình" },
  { key: "tablet", icon: "tablet_mac", label: "Tablet" },
  { key: "phu-kien", icon: "headphones", label: "Phụ kiện & Gear" },
  { key: "smartwatch", icon: "watch", label: "Smartwatch" },
  { key: "thu-cu-doi-moi", icon: "swap_horiz", label: "Thu cũ đổi mới" },
  { key: "khuyen-mai", icon: "local_fire_department", label: "Khuyến mãi", isPromo: true }
];

export const SiteHeader: React.FC<SiteHeaderProps> = ({ variant = "default" }) => {
  const { state, cartCount, openCityModal, openVoucherModal } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchText, setSearchText] = useState("");

  useEffect(() => {
    const q = new URLSearchParams(location.search).get("q") || "";
    setSearchText(q);
  }, [location.search]);

  if (variant === "minimal") {
    return null;
  }

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const q = searchText.trim();
    navigate(q ? `${ROUTES.PRODUCTS}?q=${encodeURIComponent(q)}` : ROUTES.PRODUCTS);
  };

  const userDisplayName = state.user
    ? state.user.name.split(" ").slice(-2).join(" ")
    : "Đăng nhập";

  return (
    <header className="fixed-top w-100 shadow-sm" style={{ zIndex: 1030 }}>
      <div className="w-100 nx-header-bar">
        {/* Top Bar */}
        <div className="container-xl py-2 px-3 px-md-4" data-header-topbar>
          <div className="d-flex align-items-center justify-content-between gap-3">
            {/* Brand Logo */}
            <Link
              className="d-flex align-items-center gap-2 flex-shrink-0 text-decoration-none"
              to={ROUTES.HOME}
            >
              <div className="nx-box-10 rounded-3 nx-logo-mark d-flex align-items-center justify-content-center flex-shrink-0">
                <span className="material-symbols-outlined nx-icon-24 nx-icon-fill">bolt</span>
              </div>
              <div className="d-flex flex-column">
                <span
                  className="fw-bolder fst-italic lh-1 text-on-surface"
                  style={{ fontSize: "21px", letterSpacing: "-0.03em" }}
                >
                  NEXUS <span className="text-primary">TECH</span>
                </span>
              </div>
            </Link>

            {/* Search Bar */}
            <form
              className="flex-grow-1 mx-2"
              style={{ maxWidth: "34rem" }}
              onSubmit={handleSearch}
            >
              <div className="nx-search-pill d-flex align-items-center rounded-pill px-3 py-2">
                <span className="material-symbols-outlined text-outline nx-icon-20 me-2 flex-shrink-0">
                  search
                </span>
                <input
                  className="w-100 bg-transparent border-0 text-on-surface small"
                  style={{ outline: "none" }}
                  placeholder="Bạn tìm gì... (iPhone 16, Laptop AI, RTX 4090)"
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                />
                <button
                  className="text-primary fw-bold nx-fs-xs flex-shrink-0 ms-2 d-none d-sm-inline"
                  type="submit"
                >
                  Tìm kiếm
                </button>
              </div>
            </form>

            {/* Utility Actions */}
            <div className="d-flex align-items-center gap-2 small fw-medium flex-shrink-0">
              {state.user?.role?.toUpperCase() === "ADMIN" && (
                <button
                  className="nx-header-action-pill d-flex align-items-center gap-1 border border-primary border-opacity-25 text-primary fw-bold"
                  type="button"
                  onClick={() => navigate(ROUTES.ADMIN)}
                >
                  <span className="material-symbols-outlined nx-icon-20 text-primary">
                    admin_panel_settings
                  </span>
                  <span className="d-none d-lg-inline">Quản trị</span>
                </button>
              )}

              <button
                className="nx-header-action-pill d-flex align-items-center gap-1"
                type="button"
                onClick={() => navigate(state.user ? ROUTES.ACCOUNT : ROUTES.LOGIN)}
              >
                <span className="material-symbols-outlined nx-icon-20 text-outline">person</span>
                <span className="d-none d-lg-inline">{userDisplayName}</span>
              </button>

              <button
                className="nx-header-action-pill d-flex align-items-center gap-2 position-relative"
                type="button"
                onClick={openVoucherModal}
              >
                <div className="position-relative d-flex align-items-center">
                  <span className="material-symbols-outlined nx-icon-20 text-outline">
                    confirmation_number
                  </span>
                  <span
                    className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-secondary text-white"
                    style={{ fontSize: "9px", padding: "2px 5px" }}
                  >
                    1
                  </span>
                </div>
                <span className="d-none d-lg-inline">Voucher</span>
              </button>

              <Link
                className="nx-header-action-pill d-flex align-items-center gap-2 position-relative text-decoration-none"
                to={ROUTES.CART}
                title="Xem giỏ hàng"
              >
                <div className="position-relative d-flex align-items-center">
                  <span className="material-symbols-outlined nx-icon-20 text-outline">
                    shopping_cart
                  </span>
                  {cartCount > 0 && (
                    <span
                      className="nexus-cart-badge position-absolute top-0 start-100 translate-middle badge rounded-pill bg-primary text-white shadow-sm"
                      style={{ fontSize: "10px" }}
                    >
                      {cartCount}
                    </span>
                  )}
                </div>
                <span className="d-none d-lg-inline">Giỏ hàng</span>
              </Link>

              <button
                className="d-flex align-items-center gap-1 bg-surface-container nx-hover-bg-high px-3 py-1 rounded-pill nx-fs-xs fw-bold text-on-surface border border-outline-variant nx-transition"
                type="button"
                onClick={openCityModal}
              >
                <span className="material-symbols-outlined nx-icon-16 text-primary">
                  location_on
                </span>
                <span>{state.city}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Category Navigation Bar */}
        {variant === "default" && (
          <div className="w-100 nx-header-nav-bar" data-header-nav>
            <div className="container-xl px-3 px-md-4">
              <nav className="d-flex align-items-center justify-content-between py-2 overflow-x-auto text-nowrap gap-1">
                {NAV_ITEMS.map((item, idx) => (
                  <Link
                    key={`${item.key}-${idx}`}
                    className={`${item.isPromo ? "nx-nav-promo gap-1" : "gap-2"} d-flex align-items-center text-decoration-none`}
                    to={resolveRoutePath(item.key)}
                  >
                    <span className="material-symbols-outlined">{item.icon}</span>
                    <span>{item.label}</span>
                    {item.badge && (
                      <span
                        className="badge rounded-pill bg-secondary text-white fw-bold"
                        style={{ fontSize: "10px", padding: "2px 6px" }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
