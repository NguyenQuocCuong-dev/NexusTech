import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { MainLayout } from "../components/layout/MainLayout";
import { formatVND, useApp } from "../context/AppContext";
import { ROUTES } from "../routes/routes";
import { productApi } from "../services/api";
import type { ProductItem } from "../types";

const CATEGORY_LABELS: Record<string, string> = {
  laptop: "Laptop",
  "dien-thoai": "Điện thoại",
  tablet: "Tablet",
  smartwatch: "Smartwatch",
  "man-hinh": "Màn hình",
  "phu-kien": "Phụ kiện"
};

interface VariantOption {
  label: string;
  desc: string;
  delta: number;
}

interface VariantGroup {
  key: string;
  title: string;
  options: VariantOption[];
}

function getVariantGroupsForProduct(product: ProductItem): VariantGroup[] {
  const baseSpec = product.specs?.[0] || "Cấu hình tiêu chuẩn";
  switch (product.category) {
    case "laptop":
      return [
        {
          key: "edition",
          title: "Cấu hình & Lưu trữ",
          options: [
            { label: `Bản tiêu chuẩn (${baseSpec})`, desc: "Nguyên seal chính hãng", delta: 0 },
            { label: "Nâng cấp +1TB SSD NVMe", desc: "Lắp đặt miễn phí tại NEXUS", delta: 2490000 }
          ]
        },
        {
          key: "care",
          title: "Gói bảo hành mở rộng",
          options: [
            { label: "Bảo hành 24 tháng chuẩn", desc: "1 đổi 1 trong 30 ngày", delta: 0 },
            { label: "NEXUS VIP Care+ 36 tháng", desc: "Bảo vệ rơi vỡ & vệ sinh trọn đời", delta: 1990000 }
          ]
        }
      ];
    case "dien-thoai":
    case "tablet":
      return [
        {
          key: "storage",
          title: "Phiên bản bộ nhớ",
          options: [
            { label: "Phiên bản tiêu chuẩn", desc: baseSpec, delta: 0 },
            { label: "Nâng cấp dung lượng cao", desc: "Lưu trữ mở rộng gấp đôi", delta: 3000000 }
          ]
        },
        {
          key: "color",
          title: "Màu sắc",
          options: [
            { label: "Đen Titan / Obsidian", desc: "Phiên bản phổ biến", delta: 0 },
            { label: "Bạc Tự Nhiên / Platinum", desc: "Hoàn thiện sang trọng", delta: 0 }
          ]
        }
      ];
    case "smartwatch":
      return [
        {
          key: "band",
          title: "Phiên bản dây đeo",
          options: [
            { label: "Dây thể thao tiêu chuẩn", desc: "Êm ái, kháng nước tốt", delta: 0 },
            { label: "Kèm dây Titan / Milanese", desc: "Tặng kèm bộ dây cao cấp", delta: 1200000 }
          ]
        }
      ];
    case "man-hinh":
      return [
        {
          key: "mount",
          title: "Tùy chọn chân đế & lắp đặt",
          options: [
            { label: "Chân đế tiêu chuẩn theo máy", desc: "Cân màu miễn phí trước khi giao", delta: 0 },
            { label: "Kèm Arm màn hình công thái học", desc: "Lắp đặt tận nơi miễn phí", delta: 1190000 }
          ]
        }
      ];
    default:
      return [
        {
          key: "bundle",
          title: "Tùy chọn phiên bản",
          options: [
            { label: "Chính hãng tiêu chuẩn", desc: "Fullbox nguyên seal", delta: 0 },
            { label: "Combo kèm hộp bảo vệ cao cấp", desc: "Bảo vệ tối đa khi di chuyển", delta: 390000 }
          ]
        }
      ];
  }
}

function buildSku(product: ProductItem): string {
  const brandCode = (product.brand || "NX").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
  return `NX-${brandCode || "TECH"}-${String(product.id).padStart(3, "0")}`;
}

export const ProductDetailPage: React.FC = () => {
  const { state, addToCart, openModal, closeModal, toast } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const idParam = (searchParams.get("id") || "").trim();
  const slugParam = (searchParams.get("slug") || "").trim();

  const [product, setProduct] = useState<ProductItem | null>(null);
  const [catalog, setCatalog] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [notFoundNotice, setNotFoundNotice] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "specs" | "reviews" | "qa">("overview");
  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>({});
  const [isSpinning360, setIsSpinning360] = useState<boolean>(false);
  const [isFavorite, setIsFavorite] = useState<boolean>(false);
  const [helpfulCount, setHelpfulCount] = useState<number>(18);
  const [helpfulLiked, setHelpfulLiked] = useState<boolean>(false);

  // Load exact product by ?id= or ?slug= + catalog for related products & fallback
  useEffect(() => {
    let cancelled = false;
    const target = idParam || slugParam;
    setLoading(true);
    setNotFoundNotice(null);
    setSelectedOptions({});
    setActiveTab("overview");
    setHelpfulLiked(false);

    const load = async () => {
      const listPromise = productApi.list().catch(() => [] as ProductItem[]);

      if (target) {
        try {
          const [fetched, list] = await Promise.all([productApi.detail(target), listPromise]);
          if (cancelled) return;
          setCatalog(Array.isArray(list) ? list : []);
          setProduct(fetched);
          setLoading(false);
          window.scrollTo({ top: 0, behavior: "smooth" });
          return;
        } catch {
          const list = await listPromise;
          if (cancelled) return;
          const items = Array.isArray(list) ? list : [];
          setCatalog(items);
          if (items.length > 0) {
            setProduct(items[0]);
            const msg = `Không tìm thấy sản phẩm "${target}" — đang hiển thị sản phẩm nổi bật.`;
            setNotFoundNotice(msg);
            toast(msg, "warning");
          } else {
            setProduct(null);
            setNotFoundNotice("Không tìm thấy sản phẩm yêu cầu hoặc máy chủ chưa phản hồi.");
          }
          setLoading(false);
          return;
        }
      }

      const list = await listPromise;
      if (cancelled) return;
      const items = Array.isArray(list) ? list : [];
      setCatalog(items);
      if (items.length > 0) {
        setProduct(items[0]);
      } else {
        setProduct(null);
        setNotFoundNotice("Hiện chưa có sản phẩm nào để hiển thị.");
      }
      setLoading(false);
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [idParam, slugParam, toast]);

  const variantGroups = useMemo(
    () => (product ? getVariantGroupsForProduct(product) : []),
    [product]
  );

  const selectedDelta = useMemo(() => {
    return variantGroups.reduce((sum, group) => {
      const idx = selectedOptions[group.key] ?? 0;
      const opt = group.options[idx] || group.options[0];
      return sum + (opt?.delta || 0);
    }, 0);
  }, [selectedOptions, variantGroups]);

  const currentPrice = product ? Math.max(0, product.price + selectedDelta) : 0;
  const hasOriginalPrice = Boolean(
    product && product.originalPrice !== null && product.originalPrice > product.price
  );
  const currentOriginalPrice = product
    ? Math.max(0, (hasOriginalPrice ? product.originalPrice! : product.price) + selectedDelta)
    : 0;

  const variantSummary = useMemo(() => {
    if (!product) return "";
    const chosen = variantGroups.map((group) => {
      const idx = selectedOptions[group.key] ?? 0;
      return (group.options[idx] || group.options[0])?.label;
    });
    const combined = chosen.filter(Boolean).join(" • ");
    if (combined) return combined;
    return product.specs?.slice(0, 3).join(" • ") || product.brand;
  }, [product, selectedOptions, variantGroups]);

  const relatedProducts = useMemo(() => {
    if (!catalog.length) return [];
    const currentId = product?.id;
    const others = catalog.filter((item) => item.id !== currentId);
    const sameCategory = product
      ? others.filter((item) => item.category === product.category)
      : [];
    const rest = product ? others.filter((item) => item.category !== product.category) : others;
    return [...sameCategory, ...rest].slice(0, 3);
  }, [catalog, product]);

  const categoryLabel = product
    ? CATEGORY_LABELS[product.category] || product.category
    : "Sản phẩm";

  const handleAddToCart = (mode: "cart" | "buy" | "installment") => {
    if (!product) return;
    if (product.stock <= 0) {
      toast("Sản phẩm tạm hết hàng. Vui lòng liên hệ 1800 6868 để đặt trước!", "warning");
      return;
    }
    addToCart({
      id: String(product.id),
      name: product.name,
      variant:
        mode === "installment" ? `${variantSummary} (Trả góp 0%)` : variantSummary,
      price: currentPrice,
      originalPrice: currentOriginalPrice,
      qty: 1
    });
    if (mode === "buy") {
      if (!state.user) {
        toast("Vui lòng đăng nhập để tiến hành thanh toán!", "warning");
        navigate(`${ROUTES.LOGIN}?next=dia-chi-giao-hang`);
        return;
      }
      navigate(ROUTES.CHECKOUT_SHIPPING);
    } else if (mode === "installment") {
      if (!state.user) {
        toast("Vui lòng đăng nhập để thanh toán Trả góp 0%!", "warning");
        navigate(`${ROUTES.LOGIN}?next=dia-chi-giao-hang`);
        return;
      }
      toast("Đã chọn gói Trả góp 0% — chuyển tới bước thanh toán", "info");
      window.setTimeout(() => navigate(ROUTES.CHECKOUT_SHIPPING), 350);
    } else {
      toast(`Đã thêm "${product.name}" (${formatVND(currentPrice)}) vào giỏ hàng`, "success");
    }
  };

  const openShowroomModal = () => {
    if (!product) return;
    openModal(
      `Hệ thống showroom còn hàng — ${product.name}`,
      <ul className="list-unstyled d-flex flex-column gap-2 mb-0 small">
        <li className="p-3 rounded-3 bg-surface-low d-flex justify-content-between">
          <span>
            <strong>NEXUS Q.1</strong> — 128 Nguyễn Thị Minh Khai, TP.HCM
          </span>
          <span className="text-success fw-bold">
            {product.stock > 0 ? `Còn ${Math.max(1, Math.ceil(product.stock / 2))} máy` : "Liên hệ"}
          </span>
        </li>
        <li className="p-3 rounded-3 bg-surface-low d-flex justify-content-between">
          <span>
            <strong>NEXUS Q.10</strong> — 312 Lý Thường Kiệt, TP.HCM
          </span>
          <span className="text-success fw-bold">
            {product.stock > 1 ? `Còn ${Math.max(1, Math.floor(product.stock / 3))} máy` : "Liên hệ"}
          </span>
        </li>
        <li className="p-3 rounded-3 bg-surface-low d-flex justify-content-between">
          <span>
            <strong>NEXUS Cầu Giấy</strong> — 88 Xuân Thủy, Hà Nội
          </span>
          <span className="text-success fw-bold">
            {product.stock > 0 ? "Sẵn hàng" : "Liên hệ"}
          </span>
        </li>
      </ul>
    );
  };

  const openReviewModal = () => {
    if (!product) return;
    openModal(
      `Viết đánh giá: ${product.name}`,
      <form
        className="d-flex flex-column gap-3"
        onSubmit={(ev) => {
          ev.preventDefault();
          closeModal();
          toast("Cảm ơn bạn đã gửi đánh giá! Đánh giá đang chờ duyệt.", "success");
        }}
      >
        <div>
          <label className="form-label small fw-bold">
            Cảm nhận của bạn về {product.name}
          </label>
          <textarea
            className="form-control rounded-3"
            rows={3}
            placeholder="Chia sẻ trải nghiệm thực tế của bạn về sản phẩm..."
            required
          />
        </div>
        <button type="submit" className="btn btn-primary rounded-3 fw-bold">
          Gửi đánh giá
        </button>
      </form>
    );
  };

  const openQuestionModal = () => {
    if (!product) return;
    openModal(
      `Đặt câu hỏi về ${product.name}`,
      <form
        className="d-flex flex-column gap-3"
        onSubmit={(ev) => {
          ev.preventDefault();
          closeModal();
          toast("Đã gửi câu hỏi tới kỹ sư NEXUS TECH! Phản hồi trong 15 phút.", "success");
        }}
      >
        <div>
          <label className="form-label small fw-bold">
            Câu hỏi kỹ thuật về {product.name}
          </label>
          <textarea
            className="form-control rounded-3"
            rows={3}
            placeholder="Nhập câu hỏi về cấu hình, phụ kiện tương thích, bảo hành..."
            required
          />
        </div>
        <button type="submit" className="btn btn-primary rounded-3 fw-bold">
          Gửi câu hỏi
        </button>
      </form>
    );
  };

  const pageTitle = product
    ? `${product.name} | NEXUS TECH`
    : "Chi tiết sản phẩm | NEXUS TECH";

  return (
    <MainLayout title={pageTitle}>
      <main className="w-100 bg-surface nx-main-offset">
        <div className="d-flex flex-column w-100">
          {notFoundNotice ? (
            <div className="container-xl mx-auto px-3 px-md-4 pt-3">
              <div
                className="alert alert-warning d-flex align-items-center justify-content-between gap-2 rounded-4 mb-0 py-2 px-3 small"
                role="alert"
              >
                <span>{notFoundNotice}</span>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-dark rounded-3 fw-semibold"
                  onClick={() => navigate(ROUTES.PRODUCTS)}
                >
                  Xem tất cả sản phẩm
                </button>
              </div>
            </div>
          ) : null}

          {loading ? (
            <section className="w-100 container-xl mx-auto px-3 px-md-4 py-5">
              <div className="bg-surface-lowest rounded-4 p-5 shadow-sm text-center d-flex flex-column align-items-center gap-3">
                <div className="spinner-border text-primary" role="status">
                  <span className="visually-hidden">Đang tải...</span>
                </div>
                <p className="nx-body-md text-on-surface-variant mb-0">
                  Đang tải thông tin chi tiết sản phẩm...
                </p>
              </div>
            </section>
          ) : !product ? (
            <section className="w-100 container-xl mx-auto px-3 px-md-4 py-5">
              <div className="bg-surface-lowest rounded-4 p-5 shadow-sm text-center d-flex flex-column align-items-center gap-3">
                <span className="material-symbols-outlined text-outline" style={{ fontSize: 52 }}>
                  inventory_2
                </span>
                <h1 className="nx-font-display nx-headline-sm fw-bold text-on-surface mb-0">
                  Không tìm thấy sản phẩm
                </h1>
                <button
                  type="button"
                  className="btn btn-primary rounded-3 fw-bold px-4"
                  onClick={() => navigate(ROUTES.PRODUCTS)}
                >
                  Quay lại danh mục sản phẩm
                </button>
              </div>
            </section>
          ) : (
            <>
              {/* 1. Dynamic Breadcrumb */}
              <div className="w-100 bg-surface-low bg-surface-lowest-glass">
                <div className="container-xl mx-auto px-3 px-md-4 py-3 d-flex align-items-center justify-content-between nx-body-sm text-on-surface-variant">
                  <nav className="d-flex align-items-center gap-2 overflow-x-auto text-nowrap">
                    <Link
                      to={ROUTES.HOME}
                      className="nx-hover-primary nx-transition d-flex align-items-center gap-1 text-decoration-none text-on-surface-variant"
                    >
                      <span className="material-symbols-outlined nx-icon-16">home</span>
                      <span>Trang chủ</span>
                    </Link>
                    <span className="text-outline-variant fw-medium">/</span>
                    <Link
                      to={`${ROUTES.PRODUCTS}?cat=${encodeURIComponent(product.category)}`}
                      className="nx-hover-primary nx-transition text-decoration-none text-on-surface-variant"
                    >
                      {categoryLabel}
                    </Link>
                    <span className="text-outline-variant fw-medium">/</span>
                    <span className="text-on-surface fw-semibold text-truncate nx-max-w-md">
                      {product.name}
                    </span>
                  </nav>
                  <div className="d-none d-md-flex align-items-center gap-3 nx-label-md flex-shrink-0">
                    <span className="d-flex align-items-center gap-1 text-primary">
                      <span className="material-symbols-outlined nx-icon-16">verified</span>
                      Chính hãng 100%
                    </span>
                    <span className="text-outline-variant">|</span>
                    <span className="d-flex align-items-center gap-1 text-on-surface-variant">
                      <span className="material-symbols-outlined nx-icon-16">local_shipping</span>
                      Giao nhanh 2h
                    </span>
                  </div>
                </div>
              </div>

              {/* 2. Main Showcase & Buy Box Section */}
              <section className="w-100 container-xl mx-auto px-3 px-md-4 py-4">
                <div className="d-grid nx-cols-1 nx-cols-lg-12 gap-4 align-items-start">
                  {/* Left Column: Gallery & Trust Badges (5 Cols) */}
                  <div className="nx-span-lg-5 d-flex flex-column gap-3 nx-sticky-sidebar">
                    <div
                      className="position-relative w-100 rounded-4 bg-surface-lowest shadow overflow-hidden d-flex align-items-center justify-content-center p-4 group"
                      style={{ height: 410 }}
                    >
                      <div className="nx-glow-orb w-60 nx-h-60 bg-primary-soft" />
                      <div className="nx-glow-orb w-60 nx-h-60 bg-secondary-soft" />

                      {/* Dynamic Badges */}
                      <div className="position-absolute top-0 mt-3 start-0 ms-3 z-1 d-flex flex-column gap-1 align-items-start">
                        {product.badge ? (
                          <span className="bg-primary text-on-primary nx-label-sm text-uppercase px-2 py-1 rounded-pill shadow-sm d-flex align-items-center gap-1">
                            <span
                              className="material-symbols-outlined nx-icon-14"
                              style={{ fontVariationSettings: "'FILL' 1" }}
                            >
                              auto_awesome
                            </span>
                            {product.badge}
                          </span>
                        ) : null}
                        {product.discountPercent > 0 ? (
                          <span className="bg-secondary text-on-secondary nx-label-sm fw-bold px-2 py-1 rounded-pill shadow-sm">
                            Tiết kiệm {product.discountPercent}%
                          </span>
                        ) : null}
                      </div>

                      {/* Top-right Action Pills */}
                      <div className="position-absolute top-0 mt-3 end-0 me-3 z-1 d-flex align-items-center gap-2">
                        <button
                          type="button"
                          id="view360Btn"
                          onClick={() => {
                            setIsSpinning360(true);
                            window.setTimeout(() => setIsSpinning360(false), 600);
                          }}
                          className="bg-surface-low nx-hover-bg-high text-on-surface px-3 py-1 rounded-pill nx-label-sm d-flex align-items-center gap-1 nx-transition shadow-sm border-0"
                        >
                          <span className="material-symbols-outlined nx-icon-16 text-primary">
                            360
                          </span>
                          <span>Xoay 360°</span>
                        </button>
                        <button
                          type="button"
                          aria-label="Lưu vào yêu thích"
                          onClick={() => {
                            setIsFavorite((prev) => {
                              const next = !prev;
                              toast(
                                next
                                  ? `Đã lưu "${product.name}" vào yêu thích`
                                  : `Đã bỏ "${product.name}" khỏi yêu thích`,
                                "info"
                              );
                              return next;
                            });
                          }}
                          className={`nx-box-8 rounded-pill bg-surface-low nx-hover-bg-high d-flex align-items-center justify-content-center nx-transition shadow-sm border-0 ${
                            isFavorite ? "text-danger" : "text-on-surface"
                          }`}
                        >
                          <span
                            className="material-symbols-outlined nx-icon-18"
                            style={isFavorite ? { fontVariationSettings: "'FILL' 1" } : undefined}
                          >
                            favorite
                          </span>
                        </button>
                      </div>

                      {/* Main Product Image */}
                      {product.imageUrl ? (
                        <img
                          id="mainProductImage"
                          alt={product.name}
                          src={product.imageUrl}
                          className={`w-100 h-100 nx-object-contain nx-transition user-select-none ${
                            isSpinning360 ? "nx-view-360" : ""
                          }`}
                        />
                      ) : (
                        <span
                          id="mainProductImage"
                          className="material-symbols-outlined text-outline"
                          style={{ fontSize: 96 }}
                        >
                          devices
                        </span>
                      )}

                      <div className="position-absolute bottom-0 mb-3 start-0 ms-3 end-0 me-3 bg-surface-lowest-glass px-3 py-2 rounded-4 d-flex align-items-center justify-content-between nx-body-sm text-on-surface-variant shadow-sm">
                        <span className="d-flex align-items-center gap-1 fw-medium text-on-surface nx-label-md">
                          <span className="material-symbols-outlined nx-icon-16 text-primary">
                            verified_user
                          </span>
                          Bảo hành 24 tháng chính hãng {product.brand}
                        </span>
                        <span className="text-primary nx-label-md fw-semibold">{categoryLabel}</span>
                      </div>
                    </div>

                    {/* Dynamic Thumbnails Strip (uses loaded product.imageUrl only) */}
                    <div className="d-grid nx-cols-4 gap-2">
                      <button
                        type="button"
                        aria-label={`Ảnh chính ${product.name}`}
                        className="thumb-btn active rounded-4 bg-surface-lowest p-2 nx-transition shadow-sm bg-primary-soft border-0"
                        style={{ height: 74 }}
                      >
                        {product.imageUrl ? (
                          <img
                            alt={product.name}
                            src={product.imageUrl}
                            className="w-100 h-100 nx-object-contain rounded-3"
                          />
                        ) : (
                          <span className="material-symbols-outlined text-primary">devices</span>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab("overview")}
                        className="thumb-btn rounded-4 bg-surface-lowest p-2 nx-transition shadow-sm nx-hover-bg-high d-flex flex-column align-items-center justify-content-center text-on-surface-variant border-0"
                        style={{ height: 74 }}
                      >
                        <span className="material-symbols-outlined nx-icon-20 text-primary">
                          auto_awesome
                        </span>
                        <span className="nx-label-sm fw-semibold mt-1">Tổng quan</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab("specs")}
                        className="thumb-btn rounded-4 bg-surface-lowest p-2 nx-transition shadow-sm nx-hover-bg-high d-flex flex-column align-items-center justify-content-center text-on-surface-variant border-0"
                        style={{ height: 74 }}
                      >
                        <span className="material-symbols-outlined nx-icon-20 text-primary">
                          memory
                        </span>
                        <span className="nx-label-sm fw-semibold mt-1">Thông số</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toast(`Video Review 4K ${product.name} đang mở...`, "info")}
                        className="thumb-btn rounded-4 bg-surface-lowest p-2 nx-transition shadow-sm nx-hover-bg-high d-flex flex-column align-items-center justify-content-center text-primary border-0"
                        style={{ height: 74 }}
                      >
                        <span className="material-symbols-outlined nx-icon-22">play_circle</span>
                        <span className="nx-label-sm fw-bold mt-1">Review 4K</span>
                      </button>
                    </div>

                    {/* Trust Badges Strip */}
                    <div className="bg-surface-low rounded-4 p-3 d-grid nx-cols-3 gap-2 text-center nx-label-md">
                      <div className="d-flex flex-column align-items-center">
                        <span className="material-symbols-outlined text-primary nx-icon-20 mb-1">
                          lock_reset
                        </span>
                        <span className="fw-semibold text-on-surface">Đổi trả 30 ngày</span>
                        <span className="nx-body-sm text-outline">Lỗi 1 đổi 1 ngay</span>
                      </div>
                      <div className="d-flex flex-column align-items-center">
                        <span className="material-symbols-outlined text-primary nx-icon-20 mb-1">
                          speed
                        </span>
                        <span className="fw-semibold text-on-surface">Giao siêu tốc 2H</span>
                        <span className="nx-body-sm text-outline">Nội thành miễn phí</span>
                      </div>
                      <div className="d-flex flex-column align-items-center">
                        <span className="material-symbols-outlined text-primary nx-icon-20 mb-1">
                          handyman
                        </span>
                        <span className="fw-semibold text-on-surface">Cài đặt VIP</span>
                        <span className="nx-body-sm text-outline">Hỗ trợ kỹ thuật 24/7</span>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Product Detail & Commercial Actions (7 Cols) */}
                  <div className="nx-span-lg-7 d-flex flex-column gap-4">
                    {/* Header Info */}
                    <div className="d-flex flex-column gap-2">
                      <div className="d-flex align-items-center gap-2 flex-wrap">
                        <span className="bg-surface-highest text-primary fw-bold nx-label-sm px-2 py-1 rounded-pill d-flex align-items-center gap-1">
                          <span className="material-symbols-outlined nx-icon-14">military_tech</span>
                          {product.brand} Chính Hãng
                        </span>
                        <span className="nx-body-sm text-outline font-monospace">
                          SKU: {buildSku(product)}
                        </span>
                        <span className="text-outline-variant">•</span>
                        <div className="d-flex align-items-center gap-1">
                          <span
                            className="material-symbols-outlined nx-icon-16 text-secondary"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            star
                          </span>
                          <span className="fw-bold text-on-surface nx-label-md">
                            {Number(product.rating || 0).toFixed(1)}
                          </span>
                          <a
                            href="#reviews"
                            onClick={() => setActiveTab("reviews")}
                            className="text-primary nx-hover-underline nx-body-sm fw-medium ms-1"
                          >
                            ({product.reviewCount || 0} đánh giá)
                          </a>
                        </div>
                      </div>

                      <h1 className="nx-font-display nx-headline-md text-on-surface mb-0">
                        {product.name}
                      </h1>

                      <p className="nx-body-md text-on-surface-variant mb-0">
                        {product.description ||
                          (product.specs?.length ? product.specs.join(" • ") : "")}
                      </p>

                      {/* Real Spec Chips */}
                      {product.specs?.length > 0 ? (
                        <div className="d-flex flex-wrap gap-1 pt-1">
                          {product.specs.map((spec, idx) => (
                            <span
                              key={`${product.id}-chip-${idx}`}
                              className={`px-2 py-1 rounded-2 nx-label-sm ${
                                idx === 0
                                  ? "bg-primary-soft text-primary fw-bold"
                                  : "bg-surface-container text-on-surface fw-medium"
                              }`}
                            >
                              {spec}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>

                    {/* Pricing Card */}
                    <div className="bg-surface-lowest rounded-4 p-4 shadow-sm d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                      <div className="d-flex flex-column">
                        <div className="d-flex align-items-baseline gap-3 flex-wrap">
                          <span
                            className="nx-font-display nx-price-hero fw-bolder"
                            id="pdp-main-price"
                            style={{ color: "#ea580c" }}
                          >
                            {formatVND(currentPrice)}
                          </span>
                          {hasOriginalPrice ? (
                            <>
                              <span
                                className="nx-body-lg text-outline text-decoration-line-through"
                                id="pdp-original-price"
                              >
                                {formatVND(currentOriginalPrice)}
                              </span>
                              <span className="bg-secondary-soft text-secondary nx-label-sm fw-bold px-2 py-1 rounded-pill">
                                -{formatVND(currentOriginalPrice - currentPrice)}
                              </span>
                            </>
                          ) : null}
                        </div>
                        <p className="nx-body-sm text-on-surface-variant d-flex align-items-center gap-1 mt-1 mb-0">
                          <span className="material-symbols-outlined text-secondary nx-icon-16">
                            credit_card
                          </span>
                          <span>
                            Trả góp 0% lãi suất chỉ từ{" "}
                            <strong className="text-on-surface fw-semibold">
                              {formatVND(Math.round(currentPrice / 12))}/tháng
                            </strong>{" "}
                            qua thẻ tín dụng hoặc CCCD
                          </span>
                        </p>
                      </div>
                      <div className="bg-surface-low px-3 py-2 rounded-4 d-flex align-items-center gap-3 flex-shrink-0">
                        <span className="material-symbols-outlined text-secondary nx-icon-24">
                          workspace_premium
                        </span>
                        <div className="d-flex flex-column text-start">
                          <span className="nx-label-sm text-outline text-uppercase fw-semibold">
                            Thành viên Nexus VIP
                          </span>
                          <span className="fw-bold text-on-surface nx-label-md">
                            Tích luỹ +{Math.floor(currentPrice / 100000).toLocaleString("vi-VN")} điểm
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Category-Appropriate Variant Selector */}
                    {variantGroups.length > 0 ? (
                      <div className="d-flex flex-column gap-3">
                        {variantGroups.map((group) => {
                          const activeIdx = selectedOptions[group.key] ?? 0;
                          return (
                            <div key={group.key} className="d-flex flex-column gap-2">
                              <div className="d-flex justify-content-between align-items-center nx-label-md">
                                <span className="fw-bold text-on-surface">{group.title}:</span>
                                <span className="text-primary fw-medium">
                                  {(group.options[activeIdx] || group.options[0])?.label}
                                </span>
                              </div>
                              <div className="d-grid nx-cols-1 nx-cols-sm-2 gap-3">
                                {group.options.map((opt, oIdx) => {
                                  const isSelected = activeIdx === oIdx;
                                  return (
                                    <button
                                      key={opt.label}
                                      type="button"
                                      onClick={() => {
                                        setSelectedOptions((prev) => ({
                                          ...prev,
                                          [group.key]: oIdx
                                        }));
                                        toast(`Đã chọn: ${opt.label}`, "info");
                                      }}
                                      className={`config-btn p-3 rounded-4 text-start nx-transition bg-surface-lowest shadow-sm d-flex flex-column justify-content-between ${
                                        isSelected ? "active border border-primary" : "border border-surface"
                                      }`}
                                    >
                                      <div className="d-flex align-items-center justify-content-between gap-2">
                                        <span className="nx-font-display nx-title-md text-on-surface fw-bold">
                                          {opt.label}
                                        </span>
                                        {isSelected ? (
                                          <span className="material-symbols-outlined text-primary nx-icon-18">
                                            check_circle
                                          </span>
                                        ) : opt.delta > 0 ? (
                                          <span className="nx-label-sm text-primary fw-bold text-nowrap">
                                            +{formatVND(opt.delta)}
                                          </span>
                                        ) : null}
                                      </div>
                                      <span className="nx-body-sm text-on-surface-variant mt-1">
                                        {opt.desc}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : null}

                    {/* Dynamic Promotional Box */}
                    <div className="bg-surface-lowest rounded-4 p-3 shadow-sm d-flex flex-column gap-2">
                      <div className="d-flex align-items-center justify-content-between">
                        <div className="d-flex align-items-center gap-2">
                          <span className="material-symbols-outlined text-secondary nx-icon-20">
                            redeem
                          </span>
                          <span className="nx-font-display nx-title-md fw-bold text-on-surface">
                            Ưu Đãi Độc Quyền NEXUS TECH
                          </span>
                        </div>
                        <span className="nx-label-sm text-secondary fw-bold text-uppercase">
                          Chính hãng {product.brand}
                        </span>
                      </div>
                      <div className="d-grid nx-cols-1 nx-cols-md-2 gap-2 nx-body-sm text-on-surface-variant">
                        {product.promoText ? (
                          <div className="d-flex align-items-start gap-2 bg-surface-low p-2 rounded-4">
                            <span className="material-symbols-outlined text-secondary nx-icon-18 flex-shrink-0 mt-1">
                              featured_seasonal_and_gifts
                            </span>
                            <div className="text-on-surface fw-medium">{product.promoText}</div>
                          </div>
                        ) : null}
                        <div className="d-flex align-items-start gap-2 bg-surface-low p-2 rounded-4">
                          <span className="material-symbols-outlined text-primary nx-icon-18 flex-shrink-0 mt-1">
                            payments
                          </span>
                          <div>
                            Nhập mã <strong className="text-on-surface">NEXUS500</strong> hoặc{" "}
                            <strong className="text-on-surface">VIP1000</strong> tại bước Thanh toán
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Inventory Location Indicator */}
                    <div className="d-flex align-items-center justify-content-between nx-body-sm p-3 rounded-4 bg-surface-low">
                      <div className="d-flex align-items-center gap-2">
                        <span
                          className={`rounded-pill flex-shrink-0 ${
                            product.stock > 0 ? "bg-success" : "bg-danger"
                          }`}
                          style={{ width: 10, height: 10 }}
                        />
                        <span className="fw-medium text-on-surface">
                          {product.stock > 0 ? (
                            <>
                              Còn <strong className="text-primary fw-bold">{product.stock} sản phẩm</strong> tại hệ thống showroom TP.HCM &amp; Hà Nội
                            </>
                          ) : (
                            <strong className="text-danger">Tạm hết hàng</strong>
                          )}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={openShowroomModal}
                        className="text-primary fw-semibold nx-hover-underline nx-label-md d-flex align-items-center border-0 bg-transparent"
                      >
                        Kiểm tra cửa hàng gần nhất
                        <span className="material-symbols-outlined nx-icon-16">chevron_right</span>
                      </button>
                    </div>

                    {/* Purchase Action Buttons */}
                    <div className="d-flex flex-column gap-3">
                      <div className="d-grid nx-cols-1 nx-cols-md-12 gap-3">
                        <button
                          type="button"
                          onClick={() => handleAddToCart("buy")}
                          className="nx-span-md-8 bg-primary text-on-primary nx-font-display nx-title-lg py-3 px-4 rounded-4 d-flex align-items-center justify-content-center gap-2 shadow nx-hover-lift nx-transition border-0"
                        >
                          <span className="material-symbols-outlined nx-icon-24">shopping_bag</span>
                          <span>MUA NGAY (Giao 2h hoặc Nhận tại shop)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddToCart("cart")}
                          className="nx-span-md-4 bg-surface-lowest nx-hover-bg-high text-primary border border-primary nx-font-display nx-title-md py-3 px-3 rounded-4 d-flex align-items-center justify-content-center gap-2 shadow-sm nx-hover-lift nx-transition"
                        >
                          <span className="material-symbols-outlined nx-icon-22 text-primary">
                            add_shopping_cart
                          </span>
                          <span>Thêm vào giỏ</span>
                        </button>
                      </div>
                      <div className="d-grid nx-cols-1 nx-cols-sm-2 gap-3">
                        <button
                          type="button"
                          onClick={() => handleAddToCart("installment")}
                          className="bg-surface-low nx-hover-bg-high p-3 rounded-4 d-flex align-items-center justify-content-center gap-2 text-on-surface nx-transition border-0"
                        >
                          <span className="material-symbols-outlined text-secondary nx-icon-20">
                            credit_card
                          </span>
                          <div className="text-start">
                            <div className="nx-label-md fw-bold">TRẢ GÓP 0% QUA THẺ</div>
                            <div className="nx-body-sm text-outline">Kỳ hạn linh hoạt 3 - 12 tháng</div>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAddToCart("installment")}
                          className="bg-surface-low nx-hover-bg-high p-3 rounded-4 d-flex align-items-center justify-content-center gap-2 text-on-surface nx-transition border-0"
                        >
                          <span className="material-symbols-outlined text-primary nx-icon-20">
                            badge
                          </span>
                          <div className="text-start">
                            <div className="nx-label-md fw-bold">TRẢ GÓP QUA CCCD</div>
                            <div className="nx-body-sm text-outline">Duyệt hồ sơ online 5 phút</div>
                          </div>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 3. Interactive Deep-Dive Tabs (#tab-overview, #tab-specs, #tab-reviews, #tab-qa) */}
              <section className="w-100 bg-surface-lowest py-4 mt-3" id="reviews">
                <div className="container-xl mx-auto px-3 px-md-4">
                  {/* Tabs Navigation */}
                  <div className="d-flex align-items-center justify-content-start gap-2 overflow-x-auto pb-3 border-bottom border-surface">
                    {(
                      [
                        { key: "overview", icon: "verified", label: "Tổng quan & Đặc điểm nổi bật" },
                        { key: "specs", icon: "memory", label: "Thông số kỹ thuật chi tiết" },
                        {
                          key: "reviews",
                          icon: "star",
                          label: `Đánh giá (${product.reviewCount || 0})`
                        },
                        { key: "qa", icon: "forum", label: "Hỏi & Đáp chuyên gia" }
                      ] as const
                    ).map((tab) => {
                      const isActive = activeTab === tab.key;
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setActiveTab(tab.key)}
                          className={`pdp-tab px-4 py-2 rounded-pill nx-title-md nx-font-display nx-transition d-flex align-items-center gap-2 flex-shrink-0 border-0 ${
                            isActive
                              ? "active fw-bold bg-primary text-on-primary shadow-sm"
                              : "fw-medium bg-surface-low text-on-surface-variant nx-hover-bg-high"
                          }`}
                        >
                          <span className="material-symbols-outlined nx-icon-18">{tab.icon}</span>
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Tab 1: Overview */}
                  <div
                    className={`tab-panel py-4 ${activeTab === "overview" ? "" : "d-none"}`}
                    id="tab-overview"
                  >
                    <div className="bg-surface rounded-4 p-4 p-lg-5 shadow-sm d-grid nx-cols-1 nx-cols-lg-12 gap-4 align-items-center">
                      <div className="nx-span-lg-7 d-flex flex-column gap-3">
                        <span className="text-primary fw-bold nx-label-sm text-uppercase">
                          {product.brand} • {categoryLabel}
                        </span>
                        <h2 className="nx-font-display nx-headline-md fw-bold text-on-surface mb-0">
                          {product.name}
                        </h2>
                        <p className="nx-body-md text-on-surface-variant lh-base mb-0">
                          {product.description ||
                            `${product.name} là sản phẩm chính hãng từ ${product.brand}, được phân phối trực tiếp tại hệ thống NEXUS TECH với đầy đủ bảo hành 24 tháng và dịch vụ hỗ trợ kỹ thuật 1-đổi-1 trong 30 ngày.`}
                        </p>
                        {product.specs?.length > 0 ? (
                          <div className="d-grid nx-cols-1 nx-cols-sm-2 gap-2 pt-2">
                            {product.specs.map((spec, idx) => (
                              <div
                                key={`ov-spec-${idx}`}
                                className="bg-surface-lowest rounded-3 p-3 d-flex align-items-center gap-2 shadow-sm"
                              >
                                <span className="material-symbols-outlined text-primary nx-icon-18">
                                  check_circle
                                </span>
                                <span className="nx-body-sm fw-semibold text-on-surface">
                                  {spec}
                                </span>
                              </div>
                            ))}
                          </div>
                        ) : null}
                        {product.promoText ? (
                          <div className="bg-primary-soft text-primary rounded-3 p-3 nx-body-sm fw-semibold d-flex align-items-center gap-2">
                            <span className="material-symbols-outlined nx-icon-18">redeem</span>
                            <span>{product.promoText}</span>
                          </div>
                        ) : null}
                      </div>
                      <div
                        className="nx-span-lg-5 rounded-4 overflow-hidden bg-surface-lowest p-4 d-flex align-items-center justify-content-center shadow-sm"
                        style={{ minHeight: 280 }}
                      >
                        {product.imageUrl ? (
                          <img
                            loading="lazy"
                            alt={product.name}
                            src={product.imageUrl}
                            className="w-100 h-100 nx-object-contain"
                            style={{ maxHeight: 300 }}
                          />
                        ) : (
                          <span
                            className="material-symbols-outlined text-outline"
                            style={{ fontSize: 80 }}
                          >
                            devices
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Tab 2: Technical Specs Table */}
                  <div
                    className={`tab-panel py-4 ${activeTab === "specs" ? "" : "d-none"}`}
                    id="tab-specs"
                  >
                    <div className="bg-surface rounded-4 p-4 shadow-sm">
                      <h3 className="nx-font-display nx-headline-sm fw-bold text-on-surface mb-4">
                        Thông số kỹ thuật — {product.name}
                      </h3>
                      <div className="d-grid nx-cols-1 nx-cols-md-2 gap-3 nx-body-md">
                        <div className="d-flex align-items-center justify-content-between py-2 border-bottom border-surface gap-3">
                          <span className="text-on-surface-variant fw-medium">Thương hiệu</span>
                          <span className="text-on-surface fw-semibold text-end">
                            {product.brand}
                          </span>
                        </div>
                        <div className="d-flex align-items-center justify-content-between py-2 border-bottom border-surface gap-3">
                          <span className="text-on-surface-variant fw-medium">Danh mục</span>
                          <span className="text-on-surface fw-semibold text-end">
                            {categoryLabel}
                          </span>
                        </div>
                        <div className="d-flex align-items-center justify-content-between py-2 border-bottom border-surface gap-3">
                          <span className="text-on-surface-variant fw-medium">Mã sản phẩm (SKU)</span>
                          <span className="text-on-surface fw-semibold font-monospace text-end">
                            {buildSku(product)}
                          </span>
                        </div>
                        <div className="d-flex align-items-center justify-content-between py-2 border-bottom border-surface gap-3">
                          <span className="text-on-surface-variant fw-medium">Tình trạng kho</span>
                          <span
                            className={`fw-semibold text-end ${
                              product.stock > 0 ? "text-success" : "text-danger"
                            }`}
                          >
                            {product.stock > 0
                              ? `Còn hàng (${product.stock} sản phẩm)`
                              : "Tạm hết hàng"}
                          </span>
                        </div>
                        {(product.specs || []).map((spec, idx) => (
                          <div
                            key={`spec-row-${idx}`}
                            className="d-flex align-items-center justify-content-between py-2 border-bottom border-surface gap-3"
                          >
                            <span className="text-on-surface-variant fw-medium">
                              Thông số nổi bật #{idx + 1}
                            </span>
                            <span className="text-on-surface fw-semibold text-end">{spec}</span>
                          </div>
                        ))}
                        <div className="d-flex align-items-center justify-content-between py-2 border-bottom border-surface gap-3">
                          <span className="text-on-surface-variant fw-medium">Bảo hành</span>
                          <span className="text-on-surface fw-semibold text-end">
                            24 tháng chính hãng • 1 đổi 1 trong 30 ngày
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Tab 3: Customer Reviews */}
                  <div
                    className={`tab-panel py-4 ${activeTab === "reviews" ? "" : "d-none"}`}
                    id="tab-reviews"
                  >
                    <div className="d-flex flex-column gap-4">
                      <div className="bg-surface rounded-4 p-4 shadow-sm d-grid nx-cols-1 nx-cols-lg-12 gap-4 align-items-center">
                        <div className="nx-span-lg-4 d-flex flex-column align-items-center justify-content-center text-center pe-lg-4">
                          <span className="nx-font-display nx-display fw-bolder text-on-surface">
                            {Number(product.rating || 0).toFixed(1)}
                          </span>
                          <div className="d-flex text-secondary nx-icon-24 my-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <span
                                key={star}
                                className="material-symbols-outlined"
                                style={{ fontVariationSettings: "'FILL' 1" }}
                              >
                                {product.rating >= star ? "star" : "star_half"}
                              </span>
                            ))}
                          </div>
                          <span className="nx-body-sm text-on-surface-variant">
                            Dựa trên {product.reviewCount || 0} đánh giá về {product.name}
                          </span>
                          <button
                            type="button"
                            onClick={openReviewModal}
                            className="mt-3 bg-primary text-on-primary fw-bold nx-label-md px-4 py-2 rounded-pill shadow-sm nx-transition border-0"
                          >
                            Viết đánh giá của bạn
                          </button>
                        </div>
                        <div className="nx-span-lg-8 d-flex flex-column gap-2">
                          <div className="bg-surface-lowest rounded-4 p-4 shadow-sm d-flex flex-column gap-2">
                            <div className="d-flex align-items-center justify-content-between">
                              <span className="fw-bold text-on-surface nx-title-md">
                                Khách hàng đã mua tại NEXUS TECH
                              </span>
                              <span className="bg-success-subtle text-success nx-label-sm fw-semibold px-2 py-1 rounded-pill">
                                Đã xác thực
                              </span>
                            </div>
                            <p className="nx-body-md text-on-surface-variant mb-0">
                              Sản phẩm <strong>{product.name}</strong> đúng chuẩn chính hãng{" "}
                              {product.brand}, đóng gói cẩn thận, giao nhanh 2h và đội ngũ kỹ thuật
                              NEXUS hỗ trợ rất nhiệt tình.
                            </p>
                            <div className="pt-2 border-top border-surface">
                              <button
                                type="button"
                                onClick={() => {
                                  if (helpfulLiked) return;
                                  setHelpfulCount((c) => c + 1);
                                  setHelpfulLiked(true);
                                }}
                                className={`d-inline-flex align-items-center gap-1 nx-body-sm border-0 bg-transparent ${
                                  helpfulLiked ? "text-primary fw-bold" : "text-outline"
                                }`}
                              >
                                <span className="material-symbols-outlined nx-icon-16">
                                  thumb_up
                                </span>
                                <span>Hữu ích ({helpfulCount})</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Tab 4: Q&A */}
                  <div
                    className={`tab-panel py-4 ${activeTab === "qa" ? "" : "d-none"}`}
                    id="tab-qa"
                  >
                    <div className="bg-surface rounded-4 p-4 shadow-sm d-flex flex-column gap-3">
                      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
                        <div>
                          <h3 className="nx-font-display nx-headline-sm fw-bold text-on-surface mb-1">
                            Hỏi &amp; Đáp về {product.name}
                          </h3>
                          <p className="nx-body-sm text-on-surface-variant mb-0">
                            Giải đáp thắc mắc kỹ thuật 24/7 từ đội ngũ kỹ sư NEXUS TECH
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={openQuestionModal}
                          className="bg-surface-low nx-hover-bg-high text-on-surface fw-semibold nx-label-md px-3 py-2 rounded-4 nx-transition border border-outline-variant"
                        >
                          Đặt câu hỏi
                        </button>
                      </div>
                      <div className="bg-surface-low p-3 rounded-4 d-flex flex-column gap-2">
                        <div className="d-flex align-items-center gap-2 fw-bold text-on-surface nx-label-md">
                          <span className="nx-w-5 nx-h-5 rounded-pill bg-primary text-white d-flex align-items-center justify-content-center nx-fs-xs">
                            H
                          </span>
                          <span>
                            {product.name} có được bảo hành chính hãng và hỗ trợ trả góp 0% không?
                          </span>
                        </div>
                        <div className="ps-3 ms-2 border-start border-2 border-primary nx-body-md text-on-surface-variant">
                          <span className="text-primary fw-bold nx-label-md d-block mb-1">
                            Chuyên viên NEXUS Support:
                          </span>
                          <span>
                            Chào bạn, {product.name} là hàng chính hãng {product.brand} nguyên seal,
                            bảo hành 24 tháng và đổi mới trong 30 ngày nếu có lỗi nhà sản xuất. Sản
                            phẩm hỗ trợ trả góp 0% kỳ hạn 3–12 tháng qua thẻ tín dụng hoặc CCCD ạ!
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* 4. Related Products Section */}
              {relatedProducts.length > 0 ? (
                <section className="w-100 container-xl mx-auto px-3 px-md-4 py-4">
                  <div className="d-flex align-items-center justify-content-between mb-4">
                    <div>
                      <span className="text-primary fw-bold nx-label-sm text-uppercase">
                        Sản phẩm tương tự
                      </span>
                      <h2 className="nx-font-display nx-headline-md fw-bold text-on-surface mb-0">
                        Gợi Ý Dành Cho Bạn
                      </h2>
                    </div>
                    <Link
                      to={`${ROUTES.PRODUCTS}?cat=${encodeURIComponent(product.category)}`}
                      className="text-primary nx-hover-underline fw-semibold nx-label-md d-flex align-items-center gap-1 text-decoration-none"
                    >
                      <span>Xem thêm {categoryLabel}</span>
                      <span className="material-symbols-outlined nx-icon-16">chevron_right</span>
                    </Link>
                  </div>
                  <div className="d-grid nx-cols-1 nx-cols-md-3 gap-4">
                    {relatedProducts.map((related) => {
                      const relHasOrig =
                        related.originalPrice !== null && related.originalPrice > related.price;
                      return (
                        <div
                          key={related.id}
                          className="bg-surface-lowest rounded-4 p-4 shadow-sm d-flex flex-column justify-content-between group nx-hover-lift nx-transition"
                          style={{ cursor: "pointer" }}
                          onClick={() =>
                            navigate(
                              `${ROUTES.PRODUCT_DETAIL}?id=${related.id}&slug=${encodeURIComponent(
                                related.slug
                              )}`
                            )
                          }
                        >
                          <div>
                            <div className="nx-card-media rounded-4 bg-surface-low mb-3 d-flex align-items-center justify-content-center p-3 position-relative overflow-hidden">
                              <span className="position-absolute top-0 mt-2 start-0 ms-2 bg-surface-highest text-primary fw-bold nx-label-sm px-2 py-1 rounded-pill">
                                {related.brand}
                              </span>
                              {related.imageUrl ? (
                                <img
                                  loading="lazy"
                                  alt={related.name}
                                  className="w-100 h-100 nx-object-contain nx-transition"
                                  src={related.imageUrl}
                                />
                              ) : (
                                <span
                                  className="material-symbols-outlined text-outline"
                                  style={{ fontSize: 48 }}
                                >
                                  devices
                                </span>
                              )}
                            </div>
                            <span className="nx-label-sm text-outline fw-semibold">
                              {related.specs?.slice(0, 2).join(" • ") || related.brand}
                            </span>
                            <h3 className="nx-font-display nx-title-md fw-bold text-on-surface mt-1">
                              {related.name}
                            </h3>
                            {related.description ? (
                              <p className="nx-body-sm text-on-surface-variant mt-1 nx-line-clamp-2">
                                {related.description}
                              </p>
                            ) : null}
                          </div>
                          <div className="mt-4 pt-3 border-top border-surface d-flex align-items-center justify-content-between">
                            <div>
                              <span className="nx-font-display nx-price-card fw-bold text-primary">
                                {formatVND(related.price)}
                              </span>
                              {relHasOrig ? (
                                <span className="nx-body-sm text-outline text-decoration-line-through d-block">
                                  {formatVND(related.originalPrice!)}
                                </span>
                              ) : null}
                            </div>
                            <button
                              type="button"
                              className="bg-surface-low px-3 py-2 rounded-4 nx-label-md fw-bold nx-transition border-0"
                              onClick={(e) => {
                                e.stopPropagation();
                                toast(
                                  `Đã thêm "${related.name}" vào danh sách so sánh với ${product.name}`,
                                  "info"
                                );
                              }}
                            >
                              So sánh
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ) : null}
            </>
          )}
        </div>
      </main>
    </MainLayout>
  );
};
