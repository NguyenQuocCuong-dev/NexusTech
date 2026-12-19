import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { MainLayout } from "../components/layout/MainLayout";
import { useApp } from "../context/AppContext";
import { ROUTES, resolveRoutePath } from "../routes/routes";
import { ApiError, authApi, setAccessToken } from "../services/api";

function getInitials(name?: string): string {
  const parts = String(name || "NT").trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return parts[0].slice(0, 2).toUpperCase();
}

function extractErrorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    const raw = err.data as { data?: Record<string, string> } | null;
    if (raw?.data && typeof raw.data === "object") {
      const firstVal = Object.values(raw.data)[0];
      if (firstVal) return String(firstVal);
    }
    return err.message || "Đã xảy ra lỗi. Vui lòng thử lại.";
  }
  return "Đã xảy ra lỗi. Vui lòng thử lại.";
}

export const LoginPage: React.FC = () => {
  const { state, loginUser, logoutUser, toast } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [mode, setMode] = useState<"login" | "register">("login");
  const [isOtpMode, setIsOtpMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpCountdown, setOtpCountdown] = useState(0);
  const [remember, setRemember] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [justLoggedOut, setJustLoggedOut] = useState(searchParams.get("logged_out") === "1");

  const nextParam = searchParams.get("next");

  useEffect(() => {
    if (otpCountdown <= 0) return;
    const t = window.setInterval(() => {
      setOtpCountdown((s) => (s <= 1 ? 0 : s - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [otpCountdown]);

  const handleSwitchMode = (nextMode: "login" | "register") => {
    setMode(nextMode);
    setErrorMsg("");
    if (nextMode === "register") setIsOtpMode(false);
  };

  const handleSendOtp = () => {
    setOtpCountdown(30);
    toast("Đã gửi mã OTP 6 số đến điện thoại của bạn (Demo: 123456)", "info");
  };

  const handleLogout = () => {
    logoutUser();
    toast("Đã đăng xuất an toàn khỏi tài khoản NEXUS TECH", "info");
    setJustLoggedOut(true);
    setMode("login");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const nameVal = fullName.trim();
    const contactVal = identifier.trim();

    if (mode === "register" && nameVal.length < 2) {
      setErrorMsg("Vui lòng nhập họ và tên đầy đủ (tối thiểu 2 ký tự).");
      return;
    }
    if (!contactVal) {
      setErrorMsg("Vui lòng nhập Email hoặc Số điện thoại của bạn.");
      return;
    }
    if (isOtpMode) {
      setErrorMsg("Đăng nhập bằng mã OTP chưa được kích hoạt trên máy chủ. Vui lòng dùng mật khẩu.");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Mật khẩu phải có ít nhất 6 ký tự.");
      return;
    }

    setSubmitting(true);
    try {
      const isRegister = mode === "register";
      const authData = isRegister
        ? await authApi.register({ fullName: nameVal, identifier: contactVal, password })
        : await authApi.login({ identifier: contactVal, password });

      if (authData?.accessToken) {
        setAccessToken(authData.accessToken);
      }

      const user = loginUser(
        authData?.user || {
          name: nameVal || contactVal,
          email: contactVal.includes("@") ? contactVal : "",
          phone: contactVal.includes("@") ? "" : contactVal
        }
      );

      setSubmitSuccess(true);
      toast(
        isRegister
          ? "Tạo tài khoản thành công! Nhập mã WELCOME500 tại bước Thanh toán để giảm 500.000₫."
          : `Chào mừng ${user.name} quay trở lại NEXUS TECH!`,
        "success"
      );

      window.setTimeout(() => {
        const isAdminUser = user.role?.toUpperCase() === "ADMIN";
        const target = nextParam
          ? resolveRoutePath(nextParam)
          : isAdminUser
          ? ROUTES.ADMIN
          : ROUTES.ACCOUNT;
        navigate(target);
      }, 650);
    } catch (err) {
      setErrorMsg(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const activeTabCls =
    "px-3 py-1 rounded-2 nx-label-md fw-semibold bg-surface-lowest text-primary shadow-sm nx-transition";
  const idleTabCls =
    "px-3 py-1 rounded-2 nx-label-md fw-medium text-on-surface-variant nx-transition";

  return (
    <MainLayout title="Đăng Nhập | NEXUS TECH" headerVariant="minimal" footerVariant="minimal">
      <main className="nx-auth-page d-flex align-items-center py-5 px-3">
        <div className="container-xl" style={{ maxWidth: "960px" }}>
          <div className="mb-3">
            <Link
              className="d-inline-flex align-items-center gap-1 small fw-medium text-on-surface-variant nx-hover-primary nx-transition text-decoration-none"
              to={ROUTES.HOME}
            >
              <span className="material-symbols-outlined nx-icon-18">arrow_back</span>
              <span>Quay lại cửa hàng</span>
            </Link>
          </div>

          <div className="nx-auth-card bg-surface-lowest">
            <div className="row g-0">
              {/* LEFT BRAND PANEL */}
              <div className="col-12 col-lg-5 nx-auth-brand-panel text-white p-4 p-lg-5 d-flex flex-column justify-content-between">
                <div className="nx-auth-mesh" />
                <div className="position-relative z-1">
                  <Link
                    className="d-inline-flex align-items-center gap-2 text-decoration-none text-white mb-4"
                    to={ROUTES.HOME}
                  >
                    <div className="nx-box-10 rounded-3 nx-logo-mark d-flex align-items-center justify-content-center flex-shrink-0">
                      <span className="material-symbols-outlined nx-icon-24 nx-icon-fill">bolt</span>
                    </div>
                    <span
                      className="fw-bolder fst-italic lh-1 text-white"
                      style={{ fontSize: "22px", letterSpacing: "-0.04em" }}
                    >
                      NEXUS <span style={{ color: "#7bd0ff" }}>TECH</span>
                    </span>
                  </Link>

                  <h1
                    className="nx-font-display fw-bold lh-sm text-white mb-2"
                    style={{ fontSize: "clamp(1.55rem, 2.3vw, 1.95rem)" }}
                  >
                    Kỷ nguyên <span style={{ color: "#7bd0ff" }}>AI PC</span>
                    <br />
                    trong tầm tay bạn.
                  </h1>
                  <p className="small nx-auth-subtext mb-4 lh-base">
                    Đăng nhập một chạm để theo dõi đơn hàng, kích hoạt bảo hành điện tử và nhận ưu
                    đãi độc quyền.
                  </p>

                  <div className="d-flex flex-column gap-3">
                    <div className="nx-auth-glass-card p-3">
                      <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                        <div className="d-flex align-items-center gap-2">
                          <div
                            className="nx-box-9 rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                            style={{
                              background: "rgba(253, 118, 26, 0.22)",
                              border: "1px solid rgba(255, 182, 144, 0.35)"
                            }}
                          >
                            <span
                              className="material-symbols-outlined nx-icon-20 nx-icon-fill"
                              style={{ color: "#ffb690" }}
                            >
                              workspace_premium
                            </span>
                          </div>
                          <span className="fw-bold small text-white">NEXUS VIP Rewards</span>
                        </div>
                        <span
                          className="badge rounded-pill bg-secondary-container text-white fw-bold"
                          style={{ fontSize: "11px" }}
                        >
                          +500.000₫
                        </span>
                      </div>
                      <p className="nx-fs-xs nx-auth-subtext mb-0 lh-base">
                        Tặng ngay voucher chào mừng khi đăng ký mới và tích điểm hoàn tiền 1% cho
                        mọi đơn hàng.
                      </p>
                    </div>

                    <div className="row g-2">
                      <div className="col-6">
                        <div className="nx-auth-stat-pill p-3 h-100">
                          <div
                            className="nx-box-8 rounded-3 d-flex align-items-center justify-content-center mb-2"
                            style={{ background: "rgba(123, 208, 255, 0.16)" }}
                          >
                            <span
                              className="material-symbols-outlined nx-icon-18"
                              style={{ color: "#7bd0ff" }}
                            >
                              local_shipping
                            </span>
                          </div>
                          <div className="fw-bold small text-white">Giao hỏa tốc 2H</div>
                          <div className="nx-fs-xs nx-auth-subtext mt-1">Miễn phí nội thành</div>
                        </div>
                      </div>
                      <div className="col-6">
                        <div className="nx-auth-stat-pill p-3 h-100">
                          <div
                            className="nx-box-8 rounded-3 d-flex align-items-center justify-content-center mb-2"
                            style={{ background: "rgba(123, 208, 255, 0.16)" }}
                          >
                            <span
                              className="material-symbols-outlined nx-icon-18"
                              style={{ color: "#7bd0ff" }}
                            >
                              verified_user
                            </span>
                          </div>
                          <div className="fw-bold small text-white">1-đổi-1 30 ngày</div>
                          <div className="nx-fs-xs nx-auth-subtext mt-1">Chính hãng 100%</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="position-relative z-1 pt-4 mt-4 border-top border-white border-opacity-10 d-flex align-items-center justify-content-between nx-fs-xs nx-auth-subtext">
                  <span>85+ Showroom toàn quốc</span>
                  <span>
                    Hotline: <strong className="text-white">1800 6868</strong>
                  </span>
                </div>
              </div>

              {/* RIGHT AUTH PANEL */}
              <div className="col-12 col-lg-7 p-4 p-sm-5 bg-surface-lowest">
                {justLoggedOut && !state.user && (
                  <div
                    className="alert alert-success d-flex align-items-center gap-2 rounded-3 py-2 px-3 small mb-4"
                    role="status"
                  >
                    <span className="material-symbols-outlined nx-icon-18 flex-shrink-0">
                      check_circle
                    </span>
                    <span>Bạn đã đăng xuất an toàn khỏi NEXUS TECH.</span>
                  </div>
                )}

                {Boolean(nextParam) && !state.user && (
                  <div
                    className="alert alert-info d-flex align-items-center gap-2 rounded-3 py-2 px-3 small mb-4"
                    role="status"
                  >
                    <span className="material-symbols-outlined nx-icon-18 flex-shrink-0">
                      shopping_bag
                    </span>
                    <span>Đăng nhập để tiếp tục hoàn tất đơn hàng của bạn.</span>
                  </div>
                )}

                {state.user ? (
                  <section aria-labelledby="activeSessionHeading">
                    <div className="d-flex align-items-center gap-3 mb-4">
                      <div className="nx-box-14 rounded-pill bg-primary text-white d-flex align-items-center justify-content-center fw-bold fs-5 flex-shrink-0">
                        {getInitials(state.user.name)}
                      </div>
                      <div className="nx-min-w-0">
                        <h2
                          className="nx-font-display nx-title-lg fw-bold text-on-surface mb-0 text-truncate"
                          id="activeSessionHeading"
                        >
                          {state.user.name}
                        </h2>
                        <p className="small text-outline mb-0 text-truncate">
                          {[state.user.email, state.user.phone].filter(Boolean).join(" • ")}
                        </p>
                      </div>
                    </div>

                    {state.user.role?.toUpperCase() === "ADMIN" && (
                      <Link
                        className="p-3 rounded-3 bg-primary-soft border border-primary border-opacity-25 nx-hover-lift nx-transition d-flex align-items-center justify-content-between gap-2 text-decoration-none mb-3"
                        to={ROUTES.ADMIN}
                      >
                        <span className="d-flex align-items-center gap-2">
                          <span className="material-symbols-outlined text-primary nx-icon-20">
                            admin_panel_settings
                          </span>
                          <span className="fw-bold text-primary small">
                            Vào trang Quản trị (Admin Control Center)
                          </span>
                        </span>
                        <span className="material-symbols-outlined text-primary nx-icon-18">
                          arrow_forward
                        </span>
                      </Link>
                    )}

                    <div className="d-grid nx-cols-1 nx-cols-sm-2 gap-3 mb-4">
                      <Link
                        className="p-3 rounded-3 bg-surface-low border border-surface nx-hover-lift nx-transition d-flex align-items-center gap-2 text-decoration-none"
                        to={ROUTES.ACCOUNT}
                      >
                        <span className="material-symbols-outlined text-primary nx-icon-20">
                          person
                        </span>
                        <span className="fw-semibold text-on-surface small">
                          Tài khoản của tôi
                        </span>
                      </Link>
                      <Link
                        className="p-3 rounded-3 bg-surface-low border border-surface nx-hover-lift nx-transition d-flex align-items-center gap-2 text-decoration-none"
                        to={ROUTES.ORDER_TRACKING}
                      >
                        <span className="material-symbols-outlined text-primary nx-icon-20">
                          local_shipping
                        </span>
                        <span className="fw-semibold text-on-surface small">Đơn hàng của tôi</span>
                      </Link>
                    </div>

                    <div className="pt-3 border-top border-surface d-flex flex-column flex-sm-row gap-2">
                      <button
                        className="btn btn-outline-danger rounded-3 fw-semibold d-inline-flex align-items-center justify-content-center gap-2 px-4 py-2"
                        style={{ minHeight: "44px" }}
                        type="button"
                        onClick={handleLogout}
                      >
                        <span className="material-symbols-outlined nx-icon-18">logout</span>
                        <span>Đăng xuất</span>
                      </button>
                      <Link
                        className="btn btn-primary rounded-3 fw-semibold d-inline-flex align-items-center justify-content-center px-4 py-2"
                        to={ROUTES.HOME}
                        style={{ minHeight: "44px" }}
                      >
                        Tiếp tục mua sắm
                      </Link>
                    </div>
                  </section>
                ) : (
                  <section aria-labelledby="authFormHeading">
                    <div className="d-flex align-items-center justify-content-between gap-3 mb-4">
                      <h2
                        className="nx-font-display nx-headline-md text-on-surface fw-bold mb-0"
                        id="authFormHeading"
                      >
                        {mode === "login" ? "Đăng nhập" : "Tạo tài khoản"}
                      </h2>

                      <div
                        className="d-inline-flex align-items-center bg-surface-low p-1 rounded-3"
                        role="tablist"
                        aria-label="Chế độ xác thực"
                      >
                        <button
                          aria-selected={mode === "login"}
                          className={mode === "login" ? activeTabCls : idleTabCls}
                          role="tab"
                          style={{ minHeight: "36px" }}
                          type="button"
                          onClick={() => handleSwitchMode("login")}
                        >
                          Đăng nhập
                        </button>
                        <button
                          aria-selected={mode === "register"}
                          className={mode === "register" ? activeTabCls : idleTabCls}
                          role="tab"
                          style={{ minHeight: "36px" }}
                          type="button"
                          onClick={() => handleSwitchMode("register")}
                        >
                          Đăng ký
                        </button>
                      </div>
                    </div>

                    {errorMsg && (
                      <div
                        className="alert alert-danger d-flex align-items-center gap-2 rounded-3 py-2 px-3 small mb-3"
                        role="alert"
                        aria-live="assertive"
                      >
                        <span className="material-symbols-outlined nx-icon-18 flex-shrink-0">
                          error
                        </span>
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    <form className="nx-space-y-3" noValidate onSubmit={handleSubmit}>
                      {mode === "register" && (
                        <div>
                          <label
                            className="form-label nx-label-md fw-medium text-on-surface mb-1"
                            htmlFor="regFullName"
                          >
                            Họ và tên
                          </label>
                          <div className="nx-auth-input-wrap">
                            <span className="material-symbols-outlined nx-auth-input-icon nx-icon-20">
                              badge
                            </span>
                            <input
                              autoComplete="name"
                              className="form-control"
                              id="regFullName"
                              placeholder="Nhập họ và tên của bạn"
                              type="text"
                              value={fullName}
                              onChange={(e) => setFullName(e.target.value)}
                            />
                          </div>
                        </div>
                      )}

                      <div>
                        <div className="d-flex align-items-center justify-content-between mb-1">
                          <label
                            className="form-label nx-label-md fw-medium text-on-surface mb-0"
                            htmlFor="userIdentifier"
                          >
                            Email hoặc Số điện thoại
                          </label>
                          {mode === "login" && (
                            <button
                              className="nx-fs-xs text-primary fw-medium nx-hover-underline"
                              type="button"
                              onClick={() => {
                                setIsOtpMode((prev) => !prev);
                                setErrorMsg("");
                              }}
                            >
                              {isOtpMode ? "Dùng mật khẩu" : "Dùng mã OTP"}
                            </button>
                          )}
                        </div>
                        <div className="nx-auth-input-wrap">
                          <span className="material-symbols-outlined nx-auth-input-icon nx-icon-20">
                            person
                          </span>
                          <input
                            autoComplete="username"
                            className="form-control"
                            id="userIdentifier"
                            placeholder="name@email.com hoặc 09xx xxx xxx"
                            required
                            type="text"
                            value={identifier}
                            onChange={(e) => setIdentifier(e.target.value)}
                          />
                        </div>
                      </div>

                      {!isOtpMode ? (
                        <div>
                          <div className="d-flex align-items-center justify-content-between mb-1">
                            <label
                              className="form-label nx-label-md fw-medium text-on-surface mb-0"
                              htmlFor="userPassword"
                            >
                              Mật khẩu
                            </label>
                            <button
                              className="nx-fs-xs text-outline nx-hover-primary nx-transition"
                              type="button"
                              onClick={() =>
                                toast("Đã gửi hướng dẫn khôi phục mật khẩu!", "info")
                              }
                            >
                              Quên mật khẩu?
                            </button>
                          </div>
                          <div className="nx-auth-input-wrap">
                            <span className="material-symbols-outlined nx-auth-input-icon nx-icon-20">
                              lock
                            </span>
                            <input
                              autoComplete={mode === "login" ? "current-password" : "new-password"}
                              className="form-control pe-5"
                              id="userPassword"
                              placeholder="Nhập mật khẩu"
                              type={showPassword ? "text" : "password"}
                              value={password}
                              onChange={(e) => setPassword(e.target.value)}
                            />
                            <button
                              aria-label="Hiện hoặc ẩn mật khẩu"
                              aria-pressed={showPassword}
                              className="position-absolute end-0 me-3 text-outline nx-hover-primary d-flex align-items-center"
                              type="button"
                              onClick={() => setShowPassword((prev) => !prev)}
                            >
                              <span className="material-symbols-outlined nx-icon-20">
                                {showPassword ? "visibility_off" : "visibility"}
                              </span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <label
                            className="form-label nx-label-md fw-medium text-on-surface mb-1"
                            htmlFor="otpCodeInput"
                          >
                            Mã xác thực OTP
                          </label>
                          <div className="d-flex align-items-center gap-2">
                            <input
                              autoComplete="one-time-code"
                              className="form-control text-center fw-semibold fs-5 text-primary rounded-3"
                              id="otpCodeInput"
                              inputMode="numeric"
                              maxLength={6}
                              placeholder="• • • • • •"
                              style={{ minHeight: "48px" }}
                              type="text"
                              value={otpCode}
                              onChange={(e) => setOtpCode(e.target.value)}
                            />
                            <button
                              className="btn btn-outline-primary rounded-3 fw-semibold flex-shrink-0 px-3"
                              disabled={otpCountdown > 0}
                              style={{ minHeight: "48px" }}
                              type="button"
                              onClick={handleSendOtp}
                            >
                              {otpCountdown > 0 ? `Gửi lại (${otpCountdown}s)` : "Gửi mã"}
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="form-check pt-1">
                        <input
                          checked={remember}
                          className="form-check-input nx-cursor-pointer"
                          id="rememberSession"
                          type="checkbox"
                          onChange={(e) => setRemember(e.target.checked)}
                        />
                        <label
                          className="form-check-label small text-on-surface-variant nx-cursor-pointer"
                          htmlFor="rememberSession"
                        >
                          Ghi nhớ đăng nhập
                        </label>
                      </div>

                      <button
                        className={`btn ${
                          submitSuccess ? "btn-success" : "btn-primary"
                        } nx-auth-submit w-100 fw-semibold d-flex align-items-center justify-content-center gap-2 mt-2`}
                        disabled={submitting}
                        type="submit"
                      >
                        {submitting ? (
                          <>
                            <span
                              className="spinner-border spinner-border-sm"
                              role="status"
                              aria-hidden="true"
                            />
                            <span>ĐANG XÁC THỰC...</span>
                          </>
                        ) : submitSuccess ? (
                          <>
                            <span className="material-symbols-outlined nx-icon-20">
                              check_circle
                            </span>
                            <span>
                              {mode === "register"
                                ? "ĐĂNG KÝ THÀNH CÔNG!"
                                : "ĐĂNG NHẬP THÀNH CÔNG!"}
                            </span>
                          </>
                        ) : (
                          <>
                            <span>
                              {mode === "register"
                                ? "Tạo tài khoản"
                                : isOtpMode
                                ? "Xác nhận mã OTP"
                                : "Đăng nhập"}
                            </span>
                            <span className="material-symbols-outlined nx-icon-18">
                              arrow_forward
                            </span>
                          </>
                        )}
                      </button>
                    </form>

                    <div className="position-relative d-flex align-items-center justify-content-center my-4">
                      <div className="w-100 nx-h-line bg-surface-container" />
                      <span className="position-absolute bg-surface-lowest px-3 nx-fs-xs text-outline">
                        hoặc tiếp tục với
                      </span>
                    </div>

                    <div className="row g-2">
                      {["Google", "Apple", "Facebook"].map((provider) => (
                        <div className="col-4" key={provider}>
                          <button
                            className="nx-sso-btn w-100 d-flex align-items-center justify-content-center gap-2 px-2 small fw-medium"
                            type="button"
                            onClick={() =>
                              toast(
                                `Đăng nhập qua ${provider} sẽ được tích hợp OAuth2 ở bước tiếp theo.`,
                                "info"
                              )
                            }
                          >
                            <span>{provider}</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </MainLayout>
  );
};
