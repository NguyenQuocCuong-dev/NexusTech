import React, { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { MainLayout } from "../components/layout/MainLayout";
import { FilterSidebar, type FilterCategoryOption } from "../components/shop/FilterSidebar";
import { ProductCard } from "../components/shop/ProductCard";
import { useApp } from "../context/AppContext";
import { useProductsPagedQuery, useProductsQuery } from "../hooks/useQueries";
import { ROUTES } from "../routes/routes";
import type { ProductItem } from "../types";

const CATEGORIES: FilterCategoryOption[] = [
  { value: "all", label: "Tất cả sản phẩm" },
  { value: "laptop", label: "Laptop Gaming & AI" },
  { value: "dien-thoai", label: "Điện thoại" },
  { value: "tablet", label: "Tablet" },
  { value: "smartwatch", label: "Smartwatch" },
  { value: "man-hinh", label: "Màn hình & Máy in" },
  { value: "phu-kien", label: "Phụ kiện công nghệ" }
];

const BRANDS = ["ASUS", "Apple", "Lenovo", "MSI", "Dell", "Razer", "Samsung", "Sony", "LG", "HP", "Acer"];

const SPEC_OPTIONS = [
  "RTX 4090 / 4080",
  "RTX 4070 / 4060",
  "Core Ultra / Core i9",
  "AMD Ryzen",
  "Apple M-Series",
  "OLED / Mini-LED",
  "240Hz / 360Hz"
];

const SORT_OPTIONS = [
  { value: "featured", label: "Nổi bật nhất" },
  { value: "newest", label: "Mới nhất" },
  { value: "price-asc", label: "Giá thấp đến cao" },
  { value: "price-desc", label: "Giá cao đến thấp" }
];

export function matchesSidebarFilter(product: ProductItem, filterLabel: string): boolean {
  const lbl = filterLabel.toLowerCase().trim();
  const searchable = [
    product.name,
    product.brand,
    product.category,
    product.badge || "",
    product.description || "",
    product.promoText || "",
    ...(product.specs || [])
  ]
    .join(" ")
    .toLowerCase();

  if (lbl.includes("4090")) return searchable.includes("rtx 4090") || searchable.includes("rtx 4080");
  if (lbl.includes("4070")) return searchable.includes("rtx 4070") || searchable.includes("rtx 4060");
  if (lbl.includes("core ultra")) {
    return (
      searchable.includes("core ultra") ||
      searchable.includes("ultra 9") ||
      searchable.includes("ultra 7") ||
      searchable.includes("core i9") ||
      searchable.includes("i9-")
    );
  }
  if (lbl.includes("ryzen")) return searchable.includes("ryzen");
  if (lbl.includes("m-series")) {
    return (
      searchable.includes("apple m") ||
      /\bm[1-4]\b/.test(searchable) ||
      (product.brand.toLowerCase() === "apple" && product.category === "laptop")
    );
  }
  if (lbl.includes("oled")) {
    return (
      searchable.includes("oled") ||
      searchable.includes("mini-led") ||
      searchable.includes("amoled") ||
      searchable.includes("xdr")
    );
  }
  if (lbl.includes("240hz")) {
    return searchable.includes("240hz") || searchable.includes("360hz") || searchable.includes("480hz");
  }
  return true;
}

export const ProductsPage: React.FC = () => {
  const { addToCart } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get("q") || "";
  const category = searchParams.get("category") || "all";
  const brand = searchParams.get("brand") || "all";
  const sort = searchParams.get("sort") || "featured";
  const featuredOnly = searchParams.get("featured") === "true";
  const page = Math.max(0, Number(searchParams.get("page") || 0) || 0);
  const pageSize = 12;

  const [searchInput, setSearchInput] = useState(query);
  const [selectedSpecFilters, setSelectedSpecFilters] = useState<string[]>([]);

  const updateParam = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    for (const [k, v] of Object.entries(updates)) {
      if (!v || v === "all") {
        next.delete(k);
      } else {
        next.set(k, v);
      }
    }
    if (!("page" in updates)) {
      next.delete("page");
    }
    setSearchParams(next);
  };

  const apiParams = useMemo(
    () => ({
      q: query || undefined,
      category: category !== "all" ? category : undefined,
      brand: brand !== "all" ? brand : undefined,
      sort: sort !== "featured" ? sort : undefined,
      featured: featuredOnly ? true : undefined
    }),
    [brand, category, featuredOnly, query, sort]
  );

  // Dùng phân trang PostgreSQL khi không bật bộ lọc spec client-side
  const useServerPaging = selectedSpecFilters.length === 0;
  const pagedQuery = useProductsPagedQuery(
    useServerPaging ? { ...apiParams, page, size: pageSize } : undefined
  );
  const fullQuery = useProductsQuery(useServerPaging ? undefined : apiParams);

  const isLoading = useServerPaging ? pagedQuery.isLoading : fullQuery.isLoading;
  const isError = useServerPaging ? pagedQuery.isError : fullQuery.isError;
  const isFetching = useServerPaging ? pagedQuery.isFetching : fullQuery.isFetching;

  const { displayedProducts, totalCount, totalPages } = useMemo(() => {
    if (useServerPaging) {
      const data = pagedQuery.data;
      return {
        displayedProducts: data?.content || [],
        totalCount: data?.totalElements || 0,
        totalPages: data?.totalPages || 1
      };
    }
    const filtered = (fullQuery.data || []).filter((p) =>
      selectedSpecFilters.every((lbl) => matchesSidebarFilter(p, lbl))
    );
    const start = page * pageSize;
    return {
      displayedProducts: filtered.slice(start, start + pageSize),
      totalCount: filtered.length,
      totalPages: Math.max(1, Math.ceil(filtered.length / pageSize))
    };
  }, [fullQuery.data, page, pagedQuery.data, selectedSpecFilters, useServerPaging]);

  const handleAddToCart = (product: ProductItem) => {
    addToCart({
      id: String(product.id),
      name: product.name,
      variant: product.specs?.slice(0, 2).join(" • ") || product.brand,
      price: product.price,
      originalPrice: product.originalPrice || product.price,
      qty: 1,
      selected: true
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam({ q: searchInput.trim() || null });
  };

  const handleToggleSpec = (label: string) => {
    setSelectedSpecFilters((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
    updateParam({ page: null });
  };

  const handleReset = () => {
    setSearchInput("");
    setSelectedSpecFilters([]);
    setSearchParams(new URLSearchParams());
  };

  const currentCategoryLabel =
    CATEGORIES.find((c) => c.value === category)?.label || "Danh mục sản phẩm";

  return (
    <MainLayout title={`${currentCategoryLabel} | NEXUS TECH`}>
      <main className="container py-4 py-lg-5">
        {/* Breadcrumb */}
        <nav aria-label="breadcrumb" className="mb-3">
          <ol className="breadcrumb nx-body-sm mb-0">
            <li className="breadcrumb-item">
              <Link to={ROUTES.HOME} className="text-decoration-none">
                Trang chủ
              </Link>
            </li>
            <li className="breadcrumb-item active" aria-current="page">
              {currentCategoryLabel}
            </li>
          </ol>
        </nav>

        <div className="row g-4">
          {/* Sidebar */}
          <div className="col-12 col-lg-3">
            <FilterSidebar
              categories={CATEGORIES}
              brands={BRANDS}
              selectedCategory={category}
              selectedBrand={brand}
              featuredOnly={featuredOnly}
              selectedSpecFilters={selectedSpecFilters}
              specOptions={SPEC_OPTIONS}
              onCategoryChange={(val) => updateParam({ category: val })}
              onBrandChange={(val) => updateParam({ brand: val })}
              onFeaturedChange={(val) => updateParam({ featured: val ? "true" : null })}
              onToggleSpecFilter={handleToggleSpec}
              onReset={handleReset}
            />
          </div>

          {/* Product Grid */}
          <div className="col-12 col-lg-9">
            <div className="bg-surface-lowest rounded-4 p-3 shadow-sm border border-light-subtle mb-4">
              <div className="row g-2 align-items-center">
                <div className="col-12 col-md-5">
                  <form onSubmit={handleSearchSubmit} className="input-group input-group-sm">
                    <input
                      type="search"
                      className="form-control"
                      placeholder="Tìm theo tên, GPU, CPU, hãng..."
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                    />
                    <button type="submit" className="btn btn-primary">
                      Tìm
                    </button>
                  </form>
                </div>
                <div className="col-6 col-md-3">
                  <span className="nx-body-sm text-on-surface-variant">
                    <strong>{totalCount}</strong> sản phẩm
                    {isFetching && !isLoading ? " • Đang cập nhật..." : ""}
                  </span>
                </div>
                <div className="col-6 col-md-4 d-flex justify-content-end">
                  <select
                    className="form-select form-select-sm"
                    style={{ maxWidth: 200 }}
                    value={sort}
                    onChange={(e) => updateParam({ sort: e.target.value === "featured" ? null : e.target.value })}
                    aria-label="Sắp xếp sản phẩm"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {isLoading ? (
              <div className="row g-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="col-12 col-sm-6 col-xl-4">
                    <div className="bg-surface-lowest rounded-4 p-4 shadow-sm placeholder-glow" style={{ height: 340 }}>
                      <div className="placeholder col-12 rounded-3 mb-3" style={{ height: 170 }} />
                      <div className="placeholder col-8 mb-2" />
                      <div className="placeholder col-5" />
                    </div>
                  </div>
                ))}
              </div>
            ) : isError ? (
              <div className="alert alert-danger rounded-4 d-flex align-items-center justify-content-between">
                <span>Không thể tải danh sách sản phẩm từ máy chủ.</span>
                <button
                  type="button"
                  onClick={() => (useServerPaging ? pagedQuery.refetch() : fullQuery.refetch())}
                  className="btn btn-sm btn-outline-danger"
                >
                  Thử lại
                </button>
              </div>
            ) : displayedProducts.length === 0 ? (
              <div className="bg-surface-lowest rounded-4 p-5 text-center shadow-sm border border-light-subtle">
                <span className="material-symbols-outlined text-outline mb-2" style={{ fontSize: 56 }}>
                  search_off
                </span>
                <h2 className="nx-font-display nx-title-md mb-2">Không tìm thấy sản phẩm phù hợp</h2>
                <p className="nx-body-sm text-on-surface-variant mb-3">
                  Hãy thử thay đổi từ khóa hoặc xóa bớt tiêu chí lọc.
                </p>
                <button type="button" onClick={handleReset} className="btn btn-primary rounded-3">
                  Đặt lại bộ lọc
                </button>
              </div>
            ) : (
              <>
                <div className="row g-3">
                  {displayedProducts.map((product) => (
                    <div key={product.id} className="col-12 col-sm-6 col-xl-4">
                      <ProductCard product={product} onAddToCart={handleAddToCart} />
                    </div>
                  ))}
                </div>

                {totalPages > 1 ? (
                  <nav aria-label="Phân trang sản phẩm" className="mt-4 d-flex justify-content-center">
                    <ul className="pagination mb-0">
                      <li className={`page-item ${page <= 0 ? "disabled" : ""}`}>
                        <button
                          type="button"
                          className="page-link"
                          onClick={() => updateParam({ page: String(Math.max(0, page - 1)) })}
                        >
                          Trước
                        </button>
                      </li>
                      {Array.from({ length: totalPages }).map((_, idx) => (
                        <li key={idx} className={`page-item ${idx === page ? "active" : ""}`}>
                          <button
                            type="button"
                            className="page-link"
                            onClick={() => updateParam({ page: String(idx) })}
                          >
                            {idx + 1}
                          </button>
                        </li>
                      ))}
                      <li className={`page-item ${page >= totalPages - 1 ? "disabled" : ""}`}>
                        <button
                          type="button"
                          className="page-link"
                          onClick={() => updateParam({ page: String(Math.min(totalPages - 1, page + 1)) })}
                        >
                          Sau
                        </button>
                      </li>
                    </ul>
                  </nav>
                ) : null}
              </>
            )}
          </div>
        </div>
      </main>
    </MainLayout>
  );
};
