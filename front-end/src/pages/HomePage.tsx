import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { TemplateMount } from "../components/common/TemplateMount";
import { MainLayout } from "../components/layout/MainLayout";
import { formatVND, useApp } from "../context/AppContext";
import { ROUTES } from "../routes/routes";
import { productApi } from "../services/api";
import homeTemplate from "../templates/home.html?raw";
import type { ProductItem } from "../types";

const CATEGORY_LABELS: Record<string, string> = {
  laptop: "Laptop",
  "dien-thoai": "Điện thoại",
  tablet: "Tablet",
  smartwatch: "Smartwatch",
  "man-hinh": "Màn hình",
  "phu-kien": "Phụ kiện"
};

const FEATURED_TABS = [
  { key: "laptop", label: "Laptop AI" },
  { key: "gaming", label: "PC Đồ Họa & Gaming" },
  { key: "mobile", label: "Flagship Phone" },
  { key: "display", label: "Màn Hình Pro" }
] as const;

type FeaturedTabKey = (typeof FEATURED_TABS)[number]["key"];

function buildProductDetailUrl(product: ProductItem): string {
  return `${ROUTES.PRODUCT_DETAIL}?id=${encodeURIComponent(String(product.id))}&slug=${encodeURIComponent(product.slug)}`;
}

const RIG_PRESETS: Record<
  string,
  {
    name: string;
    score: string;
    img: string;
    cpu: string;
    gpu: string;
    ram: string;
    ssd: string;
    psu: string;
    bottleneck: string;
  }
> = {
  gaming: {
    name: "NEXUS AI-Rig Pro X",
    score: "Điểm số: 9.8/10",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuCW8PNULWaP7tcBzvcdqc1aIHoUq68hFR9jaWjUdtEsXXHTvCIkxBXLCm8lWcweCPo1iSOmTv-BEofsZdr1pvdJiwpoROnDJmdUcgE8dV1UHsdk8Lemf6A0FNK6f7yAVJdMeGBGAqnPOAOpr7aBHOYDdbfhAMllCrZB54qIj2Enogf2HXNhsBpS_vNP5GwrxSt66bSTKJC4MkEm2QrzJJ4P6hXjtwzxVrPqzznF4A",
    cpu: "Intel Core i7-14700K (20 Cores)",
    gpu: "MSI RTX 4070 Ti Super 16GB",
    ram: "Corsair Vengeance 32GB DDR5 6000MHz",
    ssd: "Samsung 990 Pro 1TB PCIe 4.0",
    psu: "Corsair RM850e 850W Gold ATX 3.0",
    bottleneck: "Nghẽn cổ chai: 0.8% (Tuyệt vời)"
  },
  render: {
    name: "NEXUS Creator Studio 3D",
    score: "Điểm số: 9.9/10",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAdAknx8tnv_OnL2Eke6mF03_pC2G_NGD4O3FSbkhSN5Enc8ajjGb25vBetAYgYanLgJHeApY53nqYY2bvToOnGQ2DA0zYmhYd2wtnQitakJQchSFHTKuubOaGBklLpf8IhAXTXVKx_zolsxEwaQEUWUOXXZUT6jceRhu2k-28Y5aMxKJNDtWKaRMiMDaY5Ew6wMBoyEadgBYAU1mwLhwFXvLA_aBHlYIJxgWsnaQ",
    cpu: "AMD Ryzen 9 9950X (16 Cores)",
    gpu: "ASUS ProArt RTX 4080 Super 16GB",
    ram: "G.Skill Trident Z5 64GB DDR5 6400MHz",
    ssd: "WD Black SN850X 2TB NVMe Gen4",
    psu: "Seasonic Vertex GX-1000W ATX 3.0",
    bottleneck: "Nghẽn cổ chai: 0.5% (Tối ưu Render)"
  },
  ai: {
    name: "NEXUS DeepLearn Tensor",
    score: "Điểm số: 10/10",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuAoF1oQfF5wW0ZLXcvIrNcAwb14esavo4ymDqUY5lzHDRRAl5Yy4j5N7G2kJ9GUshGgQ8liZ4sLQrFwA6WaZ86slqSGTSx6ZznKN4ws-PCFIQ2DY-7Km9euuPeTfLHRwb3yWnuXNiHQaduMS5rRkDro_dXSQV-68fvKNVbw-Q1UBMifCC59ry2uXUCv2w4LLPQq8AHAw4smHNmr_opwhhli7SFjgMeQaBKO6BCwmg",
    cpu: "Intel Core Ultra 9 285K (24 Cores)",
    gpu: "ROG Strix RTX 4090 OC 24GB",
    ram: "Corsair Dominator 96GB DDR5 6000MHz",
    ssd: "Samsung 990 Pro 4TB PCIe 4.0",
    psu: "ASUS ROG Thor 1200W Platinum II",
    bottleneck: "Nghẽn cổ chai: 0.3% (Chuẩn AI Lab)"
  },
  office: {
    name: "NEXUS Silent Pro Compact",
    score: "Điểm số: 9.6/10",
    img: "https://lh3.googleusercontent.com/aida-public/AB6AXuASfaTRMe3w_UsBADVh12UXA0HOeyVBMHOzqwZ-MImXaJyqvbkpwSUVmviNuuw9KLKQ3nxPTgsE62l99_emnP5boqp4u3sJQ5kn7hw0EUHvDdU_BwDWiJ-ELHTcVcZuOjE8Iyc2O3rKMch99NY8vHemKTUNZh_IbooEiVOXlQezxXOR5FiyGKstB_HC5m9qNbhn2rh-A6jbkuvSM4Sub2uTr6HmlabCyImEKx13cA",
    cpu: "Intel Core Ultra 5 245K (14 Cores)",
    gpu: "Intel Arc Integrated / RTX 4060 8GB",
    ram: "Kingston Fury Beast 32GB DDR5",
    ssd: "Samsung 990 Evo 1TB NVMe",
    psu: "Cooler Master MWE 650W Gold",
    bottleneck: "Nghẽn cổ chai: 0.9% (Siêu êm ái)"
  }
};

export const HomePage: React.FC = () => {
  const { addToCart, toast } = useApp();
  const navigate = useNavigate();

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<FeaturedTabKey>("laptop");

  const [heroSpotlightSlot, setHeroSpotlightSlot] = useState<HTMLElement | null>(null);
  const [flashSaleSlot, setFlashSaleSlot] = useState<HTMLElement | null>(null);
  const [featuredGridSlot, setFeaturedGridSlot] = useState<HTMLElement | null>(null);
  const [featuredTabsSlot, setFeaturedTabsSlot] = useState<HTMLElement | null>(null);

  const rootRef = useRef<HTMLElement | null>(null);
  const productsRef = useRef<ProductItem[]>([]);
  productsRef.current = products;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    productApi
      .list()
      .then((items) => {
        if (!cancelled) {
          setProducts(Array.isArray(items) ? items : []);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setProducts([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const heroProduct = useMemo<ProductItem | null>(() => {
    if (!products.length) return null;
    return (
      products.find((p) => p.featured && p.category === "laptop") ||
      products.find((p) => p.featured) ||
      products[0]
    );
  }, [products]);

  const flagshipPhoneProduct = useMemo<ProductItem | null>(() => {
    if (!products.length) return null;
    return (
      products.find((p) => p.category === "dien-thoai" && p.featured) ||
      products.find((p) => p.category === "dien-thoai") ||
      products[1] ||
      products[0]
    );
  }, [products]);

  const flashSaleProducts = useMemo<ProductItem[]>(() => {
    if (!products.length) return [];
    return [...products]
      .sort((a, b) => (b.discountPercent || 0) - (a.discountPercent || 0))
      .slice(0, 5);
  }, [products]);

  const featuredTabProducts = useMemo<ProductItem[]>(() => {
    if (!products.length) return [];
    let filtered: ProductItem[] = [];
    switch (activeTab) {
      case "laptop":
        filtered = products.filter((p) => p.category === "laptop");
        break;
      case "gaming":
        filtered = products.filter((p) => p.featured);
        break;
      case "mobile":
        filtered = products.filter((p) =>
          ["dien-thoai", "tablet", "smartwatch"].includes(p.category)
        );
        break;
      case "display":
        filtered = products.filter((p) =>
          ["man-hinh", "phu-kien"].includes(p.category)
        );
        break;
    }
    return (filtered.length > 0 ? filtered : products).slice(0, 8);
  }, [activeTab, products]);

  // Sync Side Banner 1 and [data-path="chi-tiet-san-pham"] hrefs with real DB products
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !products.length) return;

    if (flagshipPhoneProduct) {
      const phoneBanner = root.querySelector<HTMLElement>(".nx-side-banner-amber");
      if (phoneBanner) {
        const heading = phoneBanner.querySelector<HTMLElement>("h3");
        if (heading) {
          heading.textContent = flagshipPhoneProduct.name;
        }
        const priceSpan = phoneBanner.querySelector<HTMLElement>(".nx-title-md");
        if (priceSpan) {
          priceSpan.textContent = `Từ ${formatVND(flagshipPhoneProduct.price)}`;
        }
        const img = phoneBanner.querySelector<HTMLImageElement>("img");
        if (img && flagshipPhoneProduct.imageUrl) {
          img.src = flagshipPhoneProduct.imageUrl;
          img.alt = flagshipPhoneProduct.name;
        }
      }
    }

    root
      .querySelectorAll<HTMLAnchorElement>('main a[data-path="chi-tiet-san-pham"]')
      .forEach((anchor, idx) => {
        const targetProduct = products[idx % products.length];
        if (targetProduct) {
          anchor.setAttribute("href", buildProductDetailUrl(targetProduct));
        }
      });
  }, [flagshipPhoneProduct, products]);

  const handleAddToCart = useCallback(
    (product: ProductItem, e?: React.MouseEvent) => {
      e?.preventDefault();
      e?.stopPropagation();
      addToCart({
        id: String(product.id),
        name: product.name,
        variant: product.specs?.[0] || product.brand,
        price: product.price,
        originalPrice: product.originalPrice ?? product.price
      });
      toast(`Đã thêm "${product.name}" vào giỏ hàng`, "success");
    },
    [addToCart, toast]
  );

  const handleOpenProduct = useCallback(
    (product: ProductItem | null) => {
      if (product) {
        navigate(buildProductDetailUrl(product));
      } else {
        navigate(ROUTES.PRODUCTS);
      }
    },
    [navigate]
  );

  const onMount = useCallback(
    (root: HTMLElement) => {
      rootRef.current = root;
      const cleanups: Array<() => void> = [];

      // 1. Mount portals for Hero Spotlight, Flash Sale Grid, Featured Tabs, and Featured Products Grid
      const heroSpotlightEl = root.querySelector<HTMLElement>(".nx-hero-navy .nx-span-lg-5");
      if (heroSpotlightEl) {
        heroSpotlightEl.innerHTML = "";
        setHeroSpotlightSlot(heroSpotlightEl);
      }

      const flashGridEl = root.querySelector<HTMLElement>(
        "main .d-grid.nx-cols-1.nx-cols-sm-2.nx-cols-lg-5.gap-4"
      );
      if (flashGridEl) {
        flashGridEl.innerHTML = "";
        setFlashSaleSlot(flashGridEl);
      }

      const featuredGridEl = root.querySelector<HTMLElement>(
        "main .d-grid.nx-cols-1.nx-cols-sm-2.nx-cols-lg-4.gap-4"
      );
      if (featuredGridEl) {
        featuredGridEl.innerHTML = "";
        setFeaturedGridSlot(featuredGridEl);

        const featuredSection = featuredGridEl.closest("section");
        const tabsContainer = featuredSection?.querySelector<HTMLElement>(
          ".d-flex.align-items-center.gap-2.overflow-x-auto"
        );
        if (tabsContainer) {
          tabsContainer.innerHTML = "";
          setFeaturedTabsSlot(tabsContainer);
        }
      }

      // 2. Override [data-path="chi-tiet-san-pham"] links so they never go to bare /product-detail
      root
        .querySelectorAll<HTMLElement>('main [data-path="chi-tiet-san-pham"]')
        .forEach((el, idx) => {
          const handler = (e: Event) => {
            e.preventDefault();
            e.stopImmediatePropagation();
            const list = productsRef.current;
            const target = list.length ? list[idx % list.length] : null;
            handleOpenProduct(target);
          };
          el.addEventListener("click", handler, true);
          cleanups.push(() => el.removeEventListener("click", handler, true));
        });

      // 3. Wire Hero CTA buttons ("Mua Ngay" -> hero DB product, "Khám Phá Thêm" -> /products)
      root.querySelectorAll<HTMLElement>(".nx-hero-navy button").forEach((btn) => {
        const txt = (btn.textContent || "").trim().toLowerCase();
        if (txt.includes("mua ngay")) {
          const handler = (e: Event) => {
            e.preventDefault();
            const list = productsRef.current;
            const target =
              list.find((p) => p.featured && p.category === "laptop") ||
              list.find((p) => p.featured) ||
              list[0] ||
              null;
            handleOpenProduct(target);
          };
          btn.addEventListener("click", handler);
          cleanups.push(() => btn.removeEventListener("click", handler));
        } else if (txt.includes("khám phá")) {
          const handler = (e: Event) => {
            e.preventDefault();
            navigate(ROUTES.PRODUCTS);
          };
          btn.addEventListener("click", handler);
          cleanups.push(() => btn.removeEventListener("click", handler));
        }
      });

      // 4. Wire Side Feature Banners to real DB products
      const phoneBanner = root.querySelector<HTMLElement>(".nx-side-banner-amber");
      if (phoneBanner) {
        phoneBanner.style.cursor = "pointer";
        const handler = (e: Event) => {
          if ((e.target as HTMLElement).closest("button, a")) return;
          const list = productsRef.current;
          const target =
            list.find((p) => p.category === "dien-thoai" && p.featured) ||
            list.find((p) => p.category === "dien-thoai") ||
            list[0] ||
            null;
          handleOpenProduct(target);
        };
        phoneBanner.addEventListener("click", handler);
        cleanups.push(() => phoneBanner.removeEventListener("click", handler));
      }

      const workstationBanner = root.querySelector<HTMLElement>(".nx-side-banner-cyan");
      if (workstationBanner) {
        workstationBanner.style.cursor = "pointer";
        const handler = (e: Event) => {
          if ((e.target as HTMLElement).closest("button, a")) return;
          navigate(`${ROUTES.PRODUCTS}?cat=man-hinh`);
        };
        workstationBanner.addEventListener("click", handler);
        cleanups.push(() => workstationBanner.removeEventListener("click", handler));
      }

      // 5. Wire AI PC Builder interactive simulator
      const budgetRange = root.querySelector<HTMLInputElement>("#ai-budget-range");
      const budgetValue = root.querySelector<HTMLElement>("#ai-budget-value");
      const purposeBtns = root.querySelectorAll<HTMLElement>(".ai-purpose-btn");
      let currentPurpose = "gaming";

      const applyRigPreset = (key: string, budgetMillions: number) => {
        const p = RIG_PRESETS[key] || RIG_PRESETS.gaming;
        const set = (id: string, val: string) => {
          const el = root.querySelector<HTMLElement>(`#${id}`);
          if (el) el.textContent = val;
        };
        const imgEl = root.querySelector<HTMLImageElement>("#ai-rig-img");
        if (imgEl && p.img) {
          imgEl.src = p.img;
          imgEl.alt = p.name;
        }
        set("ai-rig-name", p.name);
        set("ai-rig-score", p.score);
        set("ai-rig-cpu", budgetMillions >= 90 ? "Intel Core Ultra 9 285K (24 Cores)" : p.cpu);
        set(
          "ai-rig-gpu",
          budgetMillions >= 90
            ? "NVIDIA RTX 4090 24GB Flagship"
            : budgetMillions <= 25
            ? "NVIDIA RTX 4060 8GB"
            : p.gpu
        );
        set("ai-rig-ram", budgetMillions >= 80 ? "64GB DDR5 6400MHz Dual-Channel" : p.ram);
        set("ai-rig-ssd", budgetMillions >= 80 ? "Samsung 990 Pro 2TB PCIe 4.0" : p.ssd);
        set("ai-rig-psu", budgetMillions >= 90 ? "1000W 80+ Platinum ATX 3.0" : p.psu);
        set("ai-rig-bottleneck", p.bottleneck);
      };

      purposeBtns.forEach((btn) => {
        const handler = () => {
          currentPurpose = btn.getAttribute("data-purpose") || "gaming";
          purposeBtns.forEach((b) => {
            b.classList.remove("bg-primary", "fw-bold", "shadow-sm");
            b.classList.add(
              "bg-white-soft",
              "border",
              "border-white",
              "border-opacity-25",
              "fw-medium"
            );
          });
          btn.classList.add("bg-primary", "fw-bold", "shadow-sm");
          btn.classList.remove(
            "bg-white-soft",
            "border",
            "border-white",
            "border-opacity-25",
            "fw-medium"
          );
          applyRigPreset(currentPurpose, Number(budgetRange?.value || 45));
        };
        btn.addEventListener("click", handler);
        cleanups.push(() => btn.removeEventListener("click", handler));
      });

      if (budgetRange && budgetValue) {
        const handler = () => {
          const m = Number(budgetRange.value);
          budgetValue.textContent = (m * 1000000).toLocaleString("vi-VN") + "₫";
          applyRigPreset(currentPurpose, m);
        };
        budgetRange.addEventListener("input", handler);
        cleanups.push(() => budgetRange.removeEventListener("input", handler));
      }

      return () => {
        cleanups.forEach((fn) => fn());
        if (rootRef.current === root) {
          rootRef.current = null;
        }
        setHeroSpotlightSlot(null);
        setFlashSaleSlot(null);
        setFeaturedGridSlot(null);
        setFeaturedTabsSlot(null);
      };
    },
    [handleOpenProduct, navigate]
  );

  const renderHeroSpotlight = () => {
    if (loading && !heroProduct) {
      return (
        <div className="d-flex flex-column align-items-center justify-content-center py-5 text-white opacity-75">
          <div className="spinner-border spinner-border-sm text-info mb-2" role="status" />
          <span className="nx-label-sm">Đang tải sản phẩm tâm điểm...</span>
        </div>
      );
    }

    if (!heroProduct) {
      return (
        <div className="d-flex flex-column align-items-center justify-content-center py-5 text-white opacity-75 text-center">
          <span className="nx-label-md">Khám phá danh mục sản phẩm mới nhất</span>
        </div>
      );
    }

    const hasOriginal =
      heroProduct.originalPrice !== null && heroProduct.originalPrice > heroProduct.price;

    return (
      <div
        role="button"
        tabIndex={0}
        onClick={() => handleOpenProduct(heroProduct)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleOpenProduct(heroProduct);
          }
        }}
        className="d-flex flex-column justify-content-between gap-3 h-100"
        style={{ cursor: "pointer" }}
      >
        <div
          className="nx-hero-img-glow rounded-4 overflow-hidden position-relative w-100"
          style={{ height: 215 }}
        >
          {heroProduct.imageUrl ? (
            <img
              alt={heroProduct.name}
              className="w-100 h-100 nx-object-cover"
              src={heroProduct.imageUrl}
            />
          ) : (
            <div className="w-100 h-100 d-flex align-items-center justify-content-center bg-surface-low text-outline">
              <span className="material-symbols-outlined" style={{ fontSize: 48 }}>
                devices
              </span>
            </div>
          )}
          <span
            className="position-absolute top-0 start-0 m-2 px-2 py-1 rounded-pill nx-label-sm fw-bold text-white"
            style={{
              background: "rgba(9, 20, 38, 0.78)",
              border: "1px solid rgba(56, 189, 248, 0.45)",
              backdropFilter: "blur(6px)"
            }}
          >
            {heroProduct.badge || "Tâm điểm 2025"}
          </span>
          {heroProduct.discountPercent > 0 ? (
            <span className="position-absolute top-0 end-0 m-2 bg-secondary text-white nx-label-sm px-2 py-1 rounded-2 fw-bold shadow-sm">
              -{heroProduct.discountPercent}%
            </span>
          ) : null}
        </div>
        <div className="d-flex flex-column gap-2 px-1">
          <div className="nx-font-display nx-title-lg text-white fw-bold lh-sm">
            {heroProduct.name}
          </div>
          <div className="d-flex flex-wrap align-items-center gap-1 nx-label-sm text-white">
            {(heroProduct.specs || []).slice(0, 3).map((spec, idx) => (
              <span
                key={idx}
                className="px-2 py-1 rounded-2"
                style={{
                  background: "rgba(56, 189, 248, 0.14)",
                  border: "1px solid rgba(56, 189, 248, 0.28)"
                }}
              >
                {spec}
              </span>
            ))}
          </div>
          <div className="nx-hero-divider my-1" />
          <div className="d-flex align-items-baseline justify-content-between gap-2 flex-wrap">
            {hasOriginal ? (
              <span
                className="nx-label-md text-decoration-line-through"
                style={{ color: "rgba(226, 232, 240, 0.6)" }}
              >
                {formatVND(heroProduct.originalPrice!)}
              </span>
            ) : (
              <span className="nx-label-sm text-info fw-semibold">
                Còn {heroProduct.stock} sản phẩm
              </span>
            )}
            <span className="nx-font-display nx-price-hero nx-price-glow fw-bolder">
              {formatVND(heroProduct.price)}
            </span>
          </div>
        </div>
      </div>
    );
  };

  const renderFlashSaleCards = () => {
    if (loading) {
      return Array.from({ length: 5 }).map((_, idx) => (
        <div
          key={`flash-skeleton-${idx}`}
          className="bg-surface-lowest rounded-4 p-4 shadow-sm d-flex flex-column gap-3"
        >
          <div
            className="w-100 rounded-4 bg-surface-low"
            style={{ height: 150, opacity: 0.7 }}
          />
          <div className="bg-surface-low rounded-2" style={{ height: 16, width: "60%" }} />
          <div className="bg-surface-low rounded-2" style={{ height: 36, width: "100%" }} />
          <div className="bg-surface-low rounded-2" style={{ height: 22, width: "50%" }} />
        </div>
      ));
    }

    if (!flashSaleProducts.length) {
      return (
        <div className="bg-surface-lowest rounded-4 p-4 shadow-sm text-center text-on-surface-variant" style={{ gridColumn: "1 / -1" }}>
          Hiện chưa có sản phẩm Flash Sale khả dụng.
        </div>
      );
    }

    return flashSaleProducts.map((p) => {
      const hasOriginal = p.originalPrice !== null && p.originalPrice > p.price;
      const stockRatio = Math.min(95, Math.max(25, 100 - Math.min(p.stock, 40) * 2));
      const categoryLabel = CATEGORY_LABELS[p.category] || p.category;

      return (
        <div
          key={p.id}
          role="button"
          tabIndex={0}
          onClick={() => handleOpenProduct(p)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleOpenProduct(p);
            }
          }}
          style={{ cursor: "pointer" }}
          className="bg-surface-lowest rounded-4 p-4 shadow-sm nx-hover-lift nx-transition d-flex flex-column justify-content-between group position-relative"
        >
          <div
            className="position-relative w-100 rounded-4 bg-surface-low overflow-hidden mb-3"
            style={{ aspectRatio: "4 / 3" }}
          >
            {p.discountPercent > 0 ? (
              <span className="position-absolute top-0 mt-2 start-0 ms-2 bg-secondary text-on-secondary nx-icon-14 px-2 py-1 rounded-pill fw-bold z-1 shadow-sm">
                -{p.discountPercent}%
              </span>
            ) : p.badge ? (
              <span className="position-absolute top-0 mt-2 start-0 ms-2 bg-primary text-on-primary nx-icon-14 px-2 py-1 rounded-pill fw-bold z-1 shadow-sm">
                {p.badge}
              </span>
            ) : null}
            <button
              type="button"
              aria-label="Lưu vào yêu thích"
              onClick={(e) => {
                e.stopPropagation();
                toast(`Đã lưu "${p.name}" vào danh sách yêu thích`, "info");
              }}
              className="position-absolute top-0 mt-2 end-0 me-2 nx-box-8 rounded-pill bg-surface-lowest-glass text-outline d-flex align-items-center justify-content-center z-1 nx-transition border-0"
            >
              <span className="material-symbols-outlined nx-icon-18">favorite</span>
            </button>
            {p.imageUrl ? (
              <img
                loading="lazy"
                alt={p.name}
                className="w-100 h-100 nx-object-cover nx-transition"
                src={p.imageUrl}
              />
            ) : (
              <div className="w-100 h-100 d-flex align-items-center justify-content-center text-outline">
                <span className="material-symbols-outlined" style={{ fontSize: 40 }}>
                  devices
                </span>
              </div>
            )}
          </div>
          <div>
            <div className="d-flex align-items-center gap-1 nx-icon-14 text-outline mb-1">
              <span className="text-primary fw-bold">{p.brand}</span>
              <span>•</span>
              <span>{categoryLabel}</span>
            </div>
            <h4 className="nx-font-display nx-body-md fw-bold text-on-surface nx-line-clamp-2 lh-sm nx-transition">
              {p.name}
            </h4>
            <div className="mt-3">
              <div className="nx-font-display nx-price-card text-secondary fw-bold">
                {formatVND(p.price)}
              </div>
              {hasOriginal ? (
                <div className="nx-label-sm text-outline text-decoration-line-through mt-1">
                  {formatVND(p.originalPrice!)}
                </div>
              ) : null}
            </div>
          </div>
          <div className="mt-3 pt-3 border-top border-surface-container-low">
            <div className="d-flex align-items-center justify-content-between nx-icon-14 text-outline-variant fw-semibold mb-1">
              <span className="text-secondary fw-bold d-flex align-items-center gap-1">
                <span className="material-symbols-outlined nx-icon-14">local_fire_department</span>
                {p.stock <= 8 ? `Chỉ còn ${p.stock} suất` : `Còn ${p.stock} sản phẩm`}
              </span>
              <span>★ {Number(p.rating || 4.9).toFixed(1)}</span>
            </div>
            <div className="w-100 h-2 bg-surface-high rounded-pill overflow-hidden">
              <div
                className="h-100 bg-secondary rounded-pill"
                style={{ width: `${stockRatio}%` }}
              />
            </div>
          </div>
        </div>
      );
    });
  };

  const renderFeaturedTabs = () =>
    FEATURED_TABS.map((tab) => {
      const isActive = activeTab === tab.key;
      return (
        <button
          key={tab.key}
          type="button"
          onClick={() => setActiveTab(tab.key)}
          className={`px-4 py-2 rounded-4 nx-label-md text-nowrap nx-transition border-0 ${
            isActive
              ? "bg-primary text-on-primary fw-bold shadow-sm"
              : "bg-surface-low nx-hover-bg-container text-on-surface"
          }`}
        >
          {tab.label}
        </button>
      );
    });

  const renderFeaturedCards = () => {
    if (loading) {
      return Array.from({ length: 4 }).map((_, idx) => (
        <div
          key={`feat-skeleton-${idx}`}
          className="bg-surface-lowest rounded-4 p-4 shadow-sm d-flex flex-column gap-3"
        >
          <div className="w-100 nx-card-media rounded-4 bg-surface-low" style={{ opacity: 0.7 }} />
          <div className="bg-surface-low rounded-2" style={{ height: 20, width: "75%" }} />
          <div className="bg-surface-low rounded-2" style={{ height: 36, width: "100%" }} />
          <div className="bg-surface-low rounded-2" style={{ height: 36, width: "100%" }} />
        </div>
      ));
    }

    if (!featuredTabProducts.length) {
      return (
        <div
          className="bg-surface-lowest rounded-4 p-5 shadow-sm text-center text-on-surface-variant"
          style={{ gridColumn: "1 / -1" }}
        >
          Không tìm thấy sản phẩm trong mục này.
        </div>
      );
    }

    return featuredTabProducts.map((p) => {
      const hasOriginal = p.originalPrice !== null && p.originalPrice > p.price;
      const monthlyInstallment = Math.round(p.price / 24);

      return (
        <div
          key={p.id}
          role="button"
          tabIndex={0}
          onClick={() => handleOpenProduct(p)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              handleOpenProduct(p);
            }
          }}
          style={{ cursor: "pointer" }}
          className="bg-surface-lowest rounded-4 p-4 shadow-sm nx-hover-lift nx-transition d-flex flex-column justify-content-between group"
        >
          <div>
            <div className="position-relative w-100 nx-card-media rounded-4 bg-surface-low overflow-hidden mb-3">
              {p.badge ? (
                <span className="position-absolute top-0 mt-2 start-0 ms-2 bg-primary text-on-primary nx-icon-14 px-2 py-1 rounded-pill fw-bold z-1 text-uppercase">
                  {p.badge}
                </span>
              ) : p.discountPercent > 0 ? (
                <span className="position-absolute top-0 mt-2 start-0 ms-2 bg-secondary text-on-secondary nx-icon-14 px-2 py-1 rounded-pill fw-bold z-1 text-uppercase">
                  -{p.discountPercent}% TIẾT KIỆM
                </span>
              ) : null}
              <div className="position-absolute top-0 mt-2 end-0 me-2 d-flex align-items-center gap-1 z-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toast(`Đã thêm "${p.name}" vào danh sách so sánh`, "info");
                  }}
                  className="nx-box-8 rounded-pill bg-surface-lowest-glass text-outline nx-hover-primary d-flex align-items-center justify-content-center nx-transition border-0"
                  title="So sánh"
                >
                  <span className="material-symbols-outlined nx-icon-18">balance</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    toast(`Đã lưu "${p.name}" vào danh sách yêu thích`, "info");
                  }}
                  className="nx-box-8 rounded-pill bg-surface-lowest-glass text-outline d-flex align-items-center justify-content-center nx-transition border-0"
                  title="Yêu thích"
                >
                  <span className="material-symbols-outlined nx-icon-18">favorite</span>
                </button>
              </div>
              {p.imageUrl ? (
                <img
                  loading="lazy"
                  alt={p.name}
                  className="w-100 h-100 nx-object-cover nx-transition"
                  src={p.imageUrl}
                />
              ) : (
                <div className="w-100 h-100 d-flex align-items-center justify-content-center text-outline">
                  <span className="material-symbols-outlined" style={{ fontSize: 44 }}>
                    devices
                  </span>
                </div>
              )}
            </div>

            <div className="d-flex flex-wrap align-items-center gap-1 mb-2">
              {(p.specs || []).slice(0, 3).map((spec, sIdx) => (
                <span
                  key={sIdx}
                  className="bg-surface-low text-on-surface-variant nx-icon-14 px-2 py-1 rounded-2 fw-semibold"
                >
                  {spec}
                </span>
              ))}
            </div>

            <h3 className="nx-font-display nx-body-lg fw-bold text-on-surface nx-transition nx-line-clamp-2 lh-sm">
              {p.name}
            </h3>

            <div className="d-flex align-items-center gap-2 nx-icon-14 text-outline mt-1">
              <span className="text-primary fw-semibold">{p.brand}</span>
              <span>•</span>
              <span className="text-secondary fw-semibold">
                ★ {Number(p.rating || 4.9).toFixed(1)}
              </span>
              <span>({p.reviewCount || 0} đánh giá)</span>
            </div>

            {p.description ? (
              <p className="nx-body-sm text-on-surface-variant mt-1 lh-base nx-line-clamp-2 mb-0">
                {p.description}
              </p>
            ) : null}
          </div>

          <div className="mt-4 pt-3 border-top border-surface-container-low">
            <div className="d-flex align-items-baseline gap-2 flex-wrap">
              <span className="nx-font-display nx-price-card text-primary fw-bold">
                {formatVND(p.price)}
              </span>
              {hasOriginal ? (
                <span className="nx-label-sm text-outline text-decoration-line-through">
                  {formatVND(p.originalPrice!)}
                </span>
              ) : null}
            </div>
            <div className="nx-icon-14 text-secondary fw-semibold mt-1 nx-line-clamp-1">
              {p.promoText || `Trả góp 0% chỉ từ ${formatVND(monthlyInstallment)}/tháng`}
            </div>
            <button
              type="button"
              onClick={(e) => handleAddToCart(p, e)}
              className="w-100 mt-3 py-2 bg-surface-low text-primary nx-label-md rounded-4 fw-bold d-flex align-items-center justify-content-center gap-2 nx-transition border-0"
            >
              <span className="material-symbols-outlined nx-icon-18">add_shopping_cart</span>
              <span>Thêm vào giỏ</span>
            </button>
          </div>
        </div>
      );
    });
  };

  return (
    <MainLayout title="Trang Chủ | NEXUS TECH">
      <TemplateMount html={homeTemplate} onMount={onMount} />
      {heroSpotlightSlot ? createPortal(renderHeroSpotlight(), heroSpotlightSlot) : null}
      {flashSaleSlot ? createPortal(renderFlashSaleCards(), flashSaleSlot) : null}
      {featuredTabsSlot ? createPortal(renderFeaturedTabs(), featuredTabsSlot) : null}
      {featuredGridSlot ? createPortal(renderFeaturedCards(), featuredGridSlot) : null}
    </MainLayout>
  );
};
