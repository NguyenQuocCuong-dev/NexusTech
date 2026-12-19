import React from "react";

export interface FilterCategoryOption {
  value: string;
  label: string;
}

export interface FilterSidebarProps {
  categories: FilterCategoryOption[];
  brands: string[];
  selectedCategory: string;
  selectedBrand: string;
  featuredOnly: boolean;
  selectedSpecFilters: string[];
  specOptions: string[];
  onCategoryChange: (category: string) => void;
  onBrandChange: (brand: string) => void;
  onFeaturedChange: (featured: boolean) => void;
  onToggleSpecFilter: (label: string) => void;
  onReset: () => void;
}

export const FilterSidebar: React.FC<FilterSidebarProps> = ({
  categories,
  brands,
  selectedCategory,
  selectedBrand,
  featuredOnly,
  selectedSpecFilters,
  specOptions,
  onCategoryChange,
  onBrandChange,
  onFeaturedChange,
  onToggleSpecFilter,
  onReset
}) => {
  const hasActiveFilter =
    Boolean(selectedCategory && selectedCategory !== "all") ||
    Boolean(selectedBrand && selectedBrand !== "all") ||
    featuredOnly ||
    selectedSpecFilters.length > 0;

  return (
    <aside className="bg-surface-lowest rounded-4 p-3 p-lg-4 shadow-sm border border-light-subtle">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h2 className="nx-font-display nx-title-md text-on-surface mb-0 d-flex align-items-center gap-2">
          <span className="material-symbols-outlined text-primary">tune</span>
          Bộ lọc sản phẩm
        </h2>
        {hasActiveFilter ? (
          <button
            type="button"
            onClick={onReset}
            className="btn btn-link btn-sm text-decoration-none p-0 fw-semibold"
          >
            Xóa lọc
          </button>
        ) : null}
      </div>

      {/* Danh mục */}
      <div className="mb-4">
        <h3 className="nx-label-md fw-bold text-on-surface-variant text-uppercase mb-2">
          Danh mục
        </h3>
        <div className="d-flex flex-column gap-1">
          {categories.map((cat) => {
            const active = (selectedCategory || "all") === cat.value;
            return (
              <button
                key={cat.value}
                type="button"
                onClick={() => onCategoryChange(cat.value)}
                className={`btn btn-sm text-start rounded-3 px-3 py-2 ${
                  active ? "btn-primary fw-semibold" : "btn-light text-on-surface"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Thương hiệu */}
      <div className="mb-4">
        <h3 className="nx-label-md fw-bold text-on-surface-variant text-uppercase mb-2">
          Thương hiệu
        </h3>
        <div className="d-flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => onBrandChange("all")}
            className={`btn btn-sm rounded-pill px-3 ${
              !selectedBrand || selectedBrand === "all"
                ? "btn-primary fw-semibold"
                : "btn-outline-secondary"
            }`}
          >
            Tất cả
          </button>
          {brands.map((brand) => {
            const active = selectedBrand.toLowerCase() === brand.toLowerCase();
            return (
              <button
                key={brand}
                type="button"
                onClick={() => onBrandChange(active ? "all" : brand)}
                className={`btn btn-sm rounded-pill px-3 ${
                  active ? "btn-primary fw-semibold" : "btn-outline-secondary"
                }`}
              >
                {brand}
              </button>
            );
          })}
        </div>
      </div>

      {/* Cấu hình nhanh */}
      <div className="mb-4">
        <h3 className="nx-label-md fw-bold text-on-surface-variant text-uppercase mb-2">
          Cấu hình & Tính năng
        </h3>
        <div className="d-flex flex-column gap-2">
          {specOptions.map((label) => {
            const checked = selectedSpecFilters.includes(label);
            return (
              <label
                key={label}
                className="d-flex align-items-center gap-2 nx-body-sm text-on-surface"
                style={{ cursor: "pointer" }}
              >
                <input
                  type="checkbox"
                  className="form-check-input m-0"
                  checked={checked}
                  onChange={() => onToggleSpecFilter(label)}
                />
                <span>{label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Nổi bật */}
      <div className="pt-3 border-top border-light-subtle">
        <label
          className="d-flex align-items-center justify-content-between nx-body-sm fw-semibold text-on-surface"
          style={{ cursor: "pointer" }}
        >
          <span>Chỉ sản phẩm nổi bật</span>
          <input
            type="checkbox"
            className="form-check-input m-0"
            checked={featuredOnly}
            onChange={(e) => onFeaturedChange(e.target.checked)}
          />
        </label>
      </div>
    </aside>
  );
};
