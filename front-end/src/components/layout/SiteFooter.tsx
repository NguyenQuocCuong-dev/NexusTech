import React from "react";
import { Link } from "react-router-dom";
import { ROUTES, resolveRoutePath } from "../../routes/routes";

export type FooterVariant = "default" | "minimal";

interface SiteFooterProps {
  variant?: FooterVariant;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ variant = "default" }) => {
  return (
    <footer className="w-100 bg-surface-lowest mt-3 border-top border-surface">
      {variant !== "minimal" && (
        <div className="container-xl px-3 px-md-4 py-4" data-footer-main>
          <div className="row g-4 nx-body-sm align-items-start">
            <div className="col-12 col-lg-5">
              <div className="d-flex flex-column gap-2">
                <Link
                  className="d-inline-flex align-items-center gap-2 text-decoration-none"
                  to={ROUTES.HOME}
                >
                  <div className="nx-box-10 rounded-3 nx-logo-mark d-flex align-items-center justify-content-center flex-shrink-0">
                    <span className="material-symbols-outlined nx-icon-24 nx-icon-fill">bolt</span>
                  </div>
                  <span
                    className="fw-bolder fst-italic lh-1 text-on-surface"
                    style={{ fontSize: "20px", letterSpacing: "-0.04em" }}
                  >
                    NEXUS <span className="text-primary">TECH</span>
                  </span>
                </Link>
                <p className="text-on-surface-variant mb-1 lh-base">
                  Hệ sinh thái phân phối thiết bị công nghệ cao cấp chính hãng tại Việt Nam.
                </p>
                <div className="d-flex flex-wrap gap-3 text-on-surface-variant">
                  <span className="d-inline-flex align-items-center gap-1">
                    <span className="material-symbols-outlined nx-icon-16 text-primary">call</span>
                    <span>
                      Hotline: <strong>1800 6868</strong>
                    </span>
                  </span>
                  <span className="d-inline-flex align-items-center gap-1">
                    <span className="material-symbols-outlined nx-icon-16 text-primary">mail</span>
                    <span>cskh@nexustech.vn</span>
                  </span>
                </div>
              </div>
            </div>

            <div className="col-6 col-lg-4">
              <h5 className="nx-title-md text-on-surface fw-bold mb-2">Hỗ trợ &amp; Chính sách</h5>
              <ul className="list-unstyled d-flex flex-column gap-2 text-on-surface-variant mb-0">
                <li>
                  <Link
                    className="nx-hover-primary nx-transition text-decoration-none"
                    to={resolveRoutePath("dich-vu")}
                  >
                    Bảo hành 1 đổi 1 &amp; Đổi trả 30 ngày
                  </Link>
                </li>
                <li>
                  <Link
                    className="nx-hover-primary nx-transition text-decoration-none"
                    to={ROUTES.ORDER_TRACKING}
                  >
                    Tra cứu đơn hàng &amp; Bảo hành
                  </Link>
                </li>
                <li>
                  <Link
                    className="nx-hover-primary nx-transition text-decoration-none"
                    to={resolveRoutePath("khuyen-mai")}
                  >
                    Chương trình Trả góp 0% lãi suất
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-6 col-lg-3">
              <h5 className="nx-title-md text-on-surface fw-bold mb-2">Thanh toán</h5>
              <div className="row g-2 nx-label-sm">
                <div className="col-6">
                  <div className="bg-surface-low px-2 py-2 rounded-3 text-center fw-bold text-on-surface">
                    VISA / MASTER
                  </div>
                </div>
                <div className="col-6">
                  <div className="bg-surface-low px-2 py-2 rounded-3 text-center fw-bold text-on-surface">
                    MoMo
                  </div>
                </div>
                <div className="col-6">
                  <div className="bg-surface-low px-2 py-2 rounded-3 text-center fw-bold text-on-surface">
                    Apple Pay
                  </div>
                </div>
                <div className="col-6">
                  <div className="bg-surface-low px-2 py-2 rounded-3 text-center fw-bold text-secondary">
                    Trả góp 0%
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-surface-container py-3 text-on-surface-variant nx-label-md">
        <div className="container-xl px-3 px-md-4 d-flex flex-column flex-md-row align-items-center justify-content-between gap-2 text-center text-md-start">
          <span>© 2025 NEXUS TECH.</span>
          <div className="d-flex flex-wrap align-items-center justify-content-center gap-3">
            <Link
              className="nx-hover-primary nx-transition text-decoration-none"
              to={ROUTES.CART}
            >
              Giỏ hàng
            </Link>
            <span>•</span>
            <Link
              className="nx-hover-primary nx-transition text-decoration-none"
              to={resolveRoutePath("dich-vu")}
            >
              Điều khoản dịch vụ
            </Link>
            <span>•</span>
            <Link
              className="nx-hover-primary nx-transition text-decoration-none"
              to={ROUTES.ADMIN}
            >
              Quản trị
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
