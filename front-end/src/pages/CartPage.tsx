import React, { useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MainLayout } from "../components/layout/MainLayout";
import { CartItemRow } from "../components/shop/CartItemRow";
import { ProductCard } from "../components/shop/ProductCard";
import { formatVND, useApp } from "../context/AppContext";
import { useProductsQuery } from "../hooks/useQueries";
import { ROUTES } from "../routes/routes";
import type { ProductItem } from "../types";

export const CartPage: React.FC = () => {
  const {
    state,
    cartTotals,
    addToCart,
    updateCartQty,
    removeCartItem,
    toggleCartItemSelected,
    toggleSelectAllCart,
    clearCart,
    removeVoucher,
    toast
  } = useApp();
  const navigate = useNavigate();

  const { data: catalog = [] } = useProductsQuery();

  useEffect(() => {
    if (state.voucher?.applied) {
      removeVoucher();
    }
  }, [removeVoucher, state.voucher?.applied]);

  const selectedItems = useMemo(
    () => state.cart.filter((item) => item.selected !== false),
    [state.cart]
  );
  const allSelected = state.cart.length > 0 && selectedItems.length === state.cart.length;

  const upsellProducts = useMemo(() => {
    const cartNames = new Set(state.cart.map((c) => c.name.toLowerCase()));
    return catalog.filter((p) => !cartNames.has(p.name.toLowerCase())).slice(0, 4);
  }, [catalog, state.cart]);

  const findProduct = (id: string, name: string): ProductItem | undefined =>
    catalog.find(
      (p) =>
        String(p.id) === String(id) ||
        p.slug === String(id) ||
        p.name.toLowerCase() === name.toLowerCase()
    );

  const handleCheckout = () => {
    if (selectedItems.length === 0) {
      toast("Vui lòng chọn ít nhất 1 sản phẩm để thanh toán.", "warning");
      return;
    }
    navigate(ROUTES.CHECKOUT_SHIPPING);
  };

  const handleAddUpsell = (product: ProductItem) => {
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

  return (
    <MainLayout title="Giỏ Hàng | NEXUS TECH">
      <main className="container py-4 py-lg-5">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
          <div>
            <h1 className="nx-font-display fs-3 fw-bold text-on-surface mb-1">
              Giỏ hàng của bạn ({state.cart.length})
            </h1>
            <p className="nx-body-sm text-on-surface-variant mb-0">
              {state.user
                ? "Giỏ hàng đang được đồng bộ tự động theo tài khoản của bạn."
                : "Đăng nhập để đồng bộ giỏ hàng xuyên thiết bị."}
            </p>
          </div>
          <Link to={ROUTES.PRODUCTS} className="btn btn-outline-primary btn-sm rounded-3">
            Tiếp tục mua sắm
          </Link>
        </div>

        {state.cart.length === 0 ? (
          <div className="bg-surface-lowest rounded-4 p-5 text-center shadow-sm border border-light-subtle mb-5">
            <span className="material-symbols-outlined text-outline mb-2" style={{ fontSize: 64 }}>
              shopping_cart
            </span>
            <h2 className="nx-font-display nx-title-md mb-2">Giỏ hàng đang trống</h2>
            <p className="nx-body-sm text-on-surface-variant mb-3">
              Khám phá hàng chục mẫu laptop, linh kiện và phụ kiện công nghệ mới nhất tại NEXUS TECH.
            </p>
            <Link to={ROUTES.PRODUCTS} className="btn btn-primary rounded-3 px-4">
              Khám phá sản phẩm
            </Link>
          </div>
        ) : (
          <div className="row g-4 mb-5">
            <div className="col-12 col-lg-8">
              <div className="bg-surface-lowest rounded-4 p-3 shadow-sm border border-light-subtle mb-3 d-flex align-items-center justify-content-between">
                <label className="d-flex align-items-center gap-2 mb-0 fw-semibold" style={{ cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    className="form-check-input m-0"
                    checked={allSelected}
                    onChange={(e) => toggleSelectAllCart(e.target.checked)}
                  />
                  <span>
                    Chọn tất cả ({selectedItems.length}/{state.cart.length} sản phẩm)
                  </span>
                </label>
                <button
                  type="button"
                  onClick={clearCart}
                  className="btn btn-link btn-sm text-danger text-decoration-none p-0 fw-semibold"
                >
                  Xóa tất cả
                </button>
              </div>

              <div className="d-flex flex-column gap-3">
                {state.cart.map((item, index) => (
                  <CartItemRow
                    key={`${item.id}-${item.name}-${index}`}
                    item={item}
                    index={index}
                    matchedProduct={findProduct(item.id, item.name)}
                    onToggleSelected={toggleCartItemSelected}
                    onUpdateQty={updateCartQty}
                    onRemove={removeCartItem}
                  />
                ))}
              </div>
            </div>

            <div className="col-12 col-lg-4">
              <aside className="bg-surface-lowest rounded-4 p-4 shadow-sm border border-light-subtle sticky-lg-top" style={{ top: 96 }}>
                <h2 className="nx-font-display nx-title-md mb-3">Tóm tắt đơn hàng</h2>
                <div className="d-flex flex-column gap-2 nx-body-sm pb-3 mb-3 border-bottom border-light-subtle">
                  <div className="d-flex justify-content-between">
                    <span className="text-on-surface-variant">Sản phẩm đã chọn</span>
                    <span className="fw-semibold">{cartTotals.selectedCount}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-on-surface-variant">Tạm tính</span>
                    <span className="fw-semibold">{formatVND(cartTotals.subtotal)}</span>
                  </div>
                  {cartTotals.directDiscount > 0 ? (
                    <div className="d-flex justify-content-between text-success">
                      <span>Tiết kiệm từ giá niêm yết</span>
                      <span className="fw-semibold">-{formatVND(cartTotals.directDiscount)}</span>
                    </div>
                  ) : null}
                  <div className="d-flex justify-content-between">
                    <span className="text-on-surface-variant">Phí vận chuyển</span>
                    <span className="text-primary fw-semibold">Miễn phí</span>
                  </div>
                </div>

                <div className="d-flex justify-content-between align-items-baseline mb-3">
                  <span className="fw-bold text-on-surface">Tổng tạm tính</span>
                  <span className="nx-font-display fs-4 fw-bold text-primary">
                    {formatVND(cartTotals.subtotal)}
                  </span>
                </div>

                <p className="nx-label-sm text-on-surface-variant mb-3">
                  Mã giảm giá (voucher) và xuất hóa đơn VAT sẽ được áp dụng ở bước thanh toán.
                </p>

                <button
                  type="button"
                  onClick={handleCheckout}
                  disabled={selectedItems.length === 0}
                  className="btn btn-primary w-100 py-2 rounded-3 fw-bold"
                >
                  Tiến hành đặt hàng ({cartTotals.selectedCount})
                </button>
              </aside>
            </div>
          </div>
        )}

        {upsellProducts.length > 0 ? (
          <section className="pt-2">
            <h2 className="nx-font-display nx-title-md mb-3">Có thể bạn sẽ thích</h2>
            <div className="row g-3">
              {upsellProducts.map((product) => (
                <div key={product.id} className="col-12 col-sm-6 col-lg-3">
                  <ProductCard product={product} onAddToCart={handleAddUpsell} />
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </main>
    </MainLayout>
  );
};
