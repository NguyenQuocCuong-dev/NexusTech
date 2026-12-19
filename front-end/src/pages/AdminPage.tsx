import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { formatVND, getMembershipTier, useApp } from "../context/AppContext";
import { ROUTES } from "../routes/routes";
import { ApiError, adminApi, orderApi, productApi, voucherApi } from "../services/api";
import type {
  AdminUserSummary,
  OrderApiRecord,
  ProductItem,
  ProductUpsertPayload,
  VoucherItem
} from "../types";

interface AdminProduct {
  id: string;
  slug?: string;
  sku: string;
  name: string;
  brand: string;
  category: string;
  rawCategory: string;
  price: number;
  originalPrice?: number | null;
  badge?: string | null;
  stock: number;
  imageUrl?: string | null;
  specs?: string[];
  promoText?: string | null;
  description?: string | null;
  featured?: boolean;
}

const ADMIN_CATEGORY_LABELS: Record<string, string> = {
  laptop: "Laptop AI",
  "dien-thoai": "Điện thoại",
  tablet: "Tablet",
  smartwatch: "Smartwatch",
  "man-hinh": "Màn hình",
  "phu-kien": "Phụ kiện"
};

const LABEL_TO_CATEGORY_SLUG: Record<string, string> = {
  "Laptop AI": "laptop",
  "Điện thoại": "dien-thoai",
  Tablet: "tablet",
  Smartwatch: "smartwatch",
  "Màn hình": "man-hinh",
  "Phụ kiện": "phu-kien"
};

function mapDbProductToAdmin(item: ProductItem): AdminProduct {
  return {
    id: String(item.id),
    slug: item.slug,
    sku: item.slug.toUpperCase(),
    name: item.name,
    brand: item.brand || "NEXUS",
    category: ADMIN_CATEGORY_LABELS[item.category] || item.category,
    rawCategory: item.category,
    price: item.price,
    originalPrice: item.originalPrice,
    badge: item.badge,
    stock: item.stock,
    imageUrl: item.imageUrl,
    specs: item.specs,
    promoText: item.promoText,
    description: item.description,
    featured: item.featured
  };
}

interface AdminOrder {
  code: string;
  userId?: number | null;
  customer: string;
  email?: string;
  phone: string;
  address?: string;
  items: string;
  payment: string;
  subtotal?: number;
  voucherCode?: string | null;
  voucherDiscount?: number;
  shippingFee?: number;
  vatFee?: number;
  total: number;
  status: string;
  date: string;
}

interface AdminCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  role?: string;
  tier: string;
  orders: number;
  spent: number;
}

interface AdminData {
  products: AdminProduct[];
  orders: AdminOrder[];
  customers: AdminCustomer[];
  vouchers: VoucherItem[];
}

const DEFAULT_ADMIN_DATA: AdminData = {
  products: [],
  orders: [],
  customers: [],
  vouchers: []
};

function parseVnDate(dateStr?: string): Date | null {
  if (!dateStr) return null;
  const parts = dateStr.trim().split("/");
  if (parts.length !== 3) return null;
  const day = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  const year = parseInt(parts[2], 10);
  if (!day || !month || !year) return null;
  return new Date(year, month - 1, day);
}

function buildRevenueChartRows(
  orders: AdminOrder[],
  period: "7d" | "6m"
): Array<{ label: string; amount: number; display: string; peak?: boolean }> {
  const validOrders = orders.filter((o) => (o.status || "").toLowerCase() !== "đã hủy");
  const now = new Date();
  const buckets: Array<{ key: string; label: string; amount: number }> = [];

  if (period === "7d") {
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const dd = String(d.getDate()).padStart(2, "0");
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const key = `${d.getFullYear()}-${mm}-${dd}`;
      buckets.push({ key, label: `${dd}/${mm}`, amount: 0 });
    }
    validOrders.forEach((o) => {
      const d = parseVnDate(o.date);
      if (!d) return;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
        d.getDate()
      ).padStart(2, "0")}`;
      const bucket = buckets.find((b) => b.key === key);
      if (bucket) bucket.amount += Number(o.total) || 0;
    });
  } else {
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const key = `${d.getFullYear()}-${mm}`;
      buckets.push({ key, label: `Th ${d.getMonth() + 1}`, amount: 0 });
    }
    validOrders.forEach((o) => {
      const d = parseVnDate(o.date);
      if (!d) return;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const bucket = buckets.find((b) => b.key === key);
      if (bucket) bucket.amount += Number(o.total) || 0;
    });
  }

  const maxAmount = Math.max(0, ...buckets.map((b) => b.amount));
  return buckets.map((b) => {
    const display =
      b.amount === 0
        ? "0₫"
        : b.amount >= 1_000_000
        ? `${(b.amount / 1_000_000).toFixed(b.amount % 1_000_000 === 0 ? 0 : 1)}tr`
        : `${Math.round(b.amount / 1_000)}k`;
    return {
      label: b.label,
      amount: b.amount,
      display,
      peak: maxAmount > 0 && b.amount === maxAmount
    };
  });
}

const TAB_TITLES: Record<string, string> = {
  overview: "Tổng quan hệ thống",
  products: "Quản lý Sản phẩm",
  orders: "Quản lý Đơn hàng",
  customers: "Khách hàng & Hội viên VIP",
  vouchers: "Voucher & Khuyến mãi"
};

const ORDER_STATUSES = ["Chờ xác nhận", "Đang giao 2H", "Đã giao", "Đã hủy"];

function getStatusBadgeStyle(status: string): React.CSSProperties {
  const styles: Record<string, React.CSSProperties> = {
    "Đã giao": { background: "rgba(16,185,129,0.14)", color: "#047857" },
    "Đang giao 2H": { background: "rgba(2,132,199,0.14)", color: "#0369a1" },
    "Chờ xác nhận": { background: "rgba(249,115,22,0.15)", color: "#c2410c" },
    "Đã hủy": { background: "rgba(186,26,26,0.12)", color: "#ba1a1a" }
  };
  return styles[status] || styles["Chờ xác nhận"];
}

function mapApiOrderToAdmin(ord: OrderApiRecord): AdminOrder {
  return {
    code: ord.code,
    userId: ord.userId,
    customer: ord.customerName || "Khách hàng NEXUS",
    email: ord.customerEmail || "",
    phone: ord.customerPhone || ord.customerEmail || "—",
    address: ord.shippingAddress || "",
    items:
      (ord.items || [])
        .map((i) => `${i.name}${i.qty > 1 ? ` x${i.qty}` : ""}`)
        .join(" + ") || "Đơn hàng NEXUS TECH",
    payment: ord.paymentMethod || "VietQR",
    subtotal: Number(ord.subtotal) || Number(ord.total) || 0,
    voucherCode: ord.voucherCode || null,
    voucherDiscount: Number(ord.voucherDiscount) || 0,
    shippingFee: Number(ord.shippingFee) || 0,
    vatFee: Number(ord.vatFee) || 0,
    total: Number(ord.total) || 0,
    status: ord.status || "Chờ xác nhận",
    date: ord.date || new Date().toLocaleDateString("vi-VN")
  };
}

function mapApiUserToAdmin(u: AdminUserSummary): AdminCustomer {
  const isAdminAccount = (u.role || "").toUpperCase() === "ADMIN";
  const spent = u.totalSpent ?? 0;
  return {
    id: String(u.id),
    name: u.name || u.email || u.phone || "Thành viên NEXUS",
    email: u.email || "—",
    phone: u.phone || "—",
    role: u.role || "CUSTOMER",
    tier: isAdminAccount ? "ADMIN" : getMembershipTier(spent).name,
    orders: u.orderCount ?? 0,
    spent
  };
}

interface ProductFormModalContentProps {
  existing?: AdminProduct;
  productCategories: string[];
  onSaved: (saved: AdminProduct, isEdit: boolean) => void;
  onClose: () => void;
  onToast: ReturnType<typeof useApp>["toast"];
}

const ProductFormModalContent: React.FC<ProductFormModalContentProps> = ({
  existing,
  productCategories,
  onSaved,
  onClose,
  onToast
}) => {
  const isEdit = Boolean(existing);
  const [name, setName] = useState(existing?.name || "");
  const [brand, setBrand] = useState(existing?.brand || "");
  const [sku, setSku] = useState(existing?.sku || "");
  const [category, setCategory] = useState(existing?.category || "Laptop AI");
  const [price, setPrice] = useState<number>(existing?.price ?? 29990000);
  const [stock, setStock] = useState<number>(existing?.stock ?? 10);
  const [imageUrl, setImageUrl] = useState(existing?.imageUrl || "");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await productApi.uploadImage(file);
      if (res?.url) {
        setImageUrl(res.url);
        onToast("Đã tải ảnh sản phẩm lên máy chủ thành công!", "success");
      }
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : "Không thể tải ảnh lên máy chủ. Vui lòng thử lại.";
      onToast(msg, "warning");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const trimmedName = name.trim();
    const categorySlug =
      LABEL_TO_CATEGORY_SLUG[category] || existing?.rawCategory || category.toLowerCase();
    const slugCandidate = sku
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const upsertPayload: ProductUpsertPayload = {
      name: trimmedName,
      slug: slugCandidate || existing?.slug || undefined,
      brand: (brand.trim() || trimmedName.split(/\s+/)[0] || "NEXUS").slice(0, 64),
      category: categorySlug,
      price: Number(price) || 0,
      originalPrice: existing?.originalPrice ?? null,
      badge: existing?.badge ?? null,
      stock: Math.max(0, Number(stock) || 0),
      imageUrl: imageUrl.trim() || null,
      specs: existing?.specs ?? [],
      promoText: existing?.promoText ?? null,
      description: existing?.description ?? null,
      featured: existing?.featured ?? false
    };

    try {
      const savedItem = isEdit
        ? await productApi.update(existing!.id, upsertPayload)
        : await productApi.create(upsertPayload);
      const mapped = mapDbProductToAdmin(savedItem);
      onSaved(mapped, isEdit);
      onClose();
      onToast(
        isEdit
          ? `Đã lưu "${mapped.name}" (tồn kho: ${mapped.stock}) vào Database!`
          : `Đã thêm mới "${mapped.name}" vào Database!`,
        "success"
      );
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : "Không thể lưu sản phẩm lên Database. Hãy kiểm tra quyền Admin và Back-end.";
      onToast(msg, "warning");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="d-flex flex-column gap-3" onSubmit={handleSubmit}>
      {/* Live Image Preview & Upload */}
      <div className="p-3 rounded-4 bg-surface-low border border-surface d-flex flex-column flex-sm-row align-items-sm-center gap-3">
        <div
          className="rounded-3 bg-surface-lowest border border-surface d-flex align-items-center justify-content-center overflow-hidden flex-shrink-0 p-1"
          style={{ width: 84, height: 84 }}
        >
          {imageUrl.trim() ? (
            <img
              src={imageUrl.trim()}
              alt={name || "Preview"}
              className="w-100 h-100 nx-object-contain rounded-2"
            />
          ) : (
            <span className="material-symbols-outlined text-outline" style={{ fontSize: 32 }}>
              image
            </span>
          )}
        </div>
        <div className="flex-grow-1 nx-min-w-0 d-flex flex-column gap-2">
          <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap">
            <span className="small fw-bold text-on-surface">Ảnh sản phẩm</span>
            <label
              className={`btn btn-outline-primary btn-sm rounded-3 fw-bold d-inline-flex align-items-center gap-1 mb-0 ${
                uploading ? "disabled" : "nx-cursor-pointer"
              }`}
            >
              <span className="material-symbols-outlined nx-icon-16">upload</span>
              <span>{uploading ? "Đang tải lên..." : "Chọn ảnh từ máy"}</span>
              <input
                type="file"
                accept="image/*"
                className="d-none"
                disabled={uploading}
                onChange={handleFileChange}
              />
            </label>
          </div>
          <div className="nx-input-box">
            <input
              type="text"
              placeholder="Hoặc dán URL ảnh (https://... hoặc /uploads/...)"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div>
        <label className="form-label small fw-bold mb-1">Tên sản phẩm *</label>
        <div className="nx-input-box">
          <input
            type="text"
            required
            placeholder="VD: ASUS ROG Strix SCAR 18"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
      </div>

      <div className="d-grid nx-cols-2 gap-3">
        <div>
          <label className="form-label small fw-bold mb-1">Thương hiệu *</label>
          <div className="nx-input-box">
            <input
              type="text"
              required
              placeholder="VD: ASUS, Apple, Sony"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="form-label small fw-bold mb-1">Mã SKU / Slug *</label>
          <div className="nx-input-box">
            <input
              type="text"
              required
              placeholder="rog-scar-18"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="d-grid nx-cols-1 nx-cols-sm-3 gap-3">
        <div>
          <label className="form-label small fw-bold mb-1">Danh mục *</label>
          <div className="nx-input-box">
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {productCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <span className="material-symbols-outlined position-absolute end-0 me-2 text-outline nx-icon-18 pe-none">
              expand_more
            </span>
          </div>
        </div>
        <div>
          <label className="form-label small fw-bold mb-1">Giá bán (VNĐ) *</label>
          <div className="nx-input-box">
            <input
              type="number"
              min={100000}
              step={10000}
              required
              value={price}
              onChange={(e) => setPrice(parseInt(e.target.value, 10) || 0)}
            />
          </div>
        </div>
        <div>
          <label className="form-label small fw-bold mb-1">Tồn kho *</label>
          <div className="nx-input-box">
            <input
              type="number"
              min={0}
              required
              value={stock}
              onChange={(e) => setStock(parseInt(e.target.value, 10) || 0)}
            />
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-end gap-2 pt-2">
        <button
          type="button"
          onClick={onClose}
          className="btn btn-outline-secondary btn-sm rounded-3 fw-bold"
        >
          Hủy
        </button>
        <button
          type="submit"
          disabled={saving || uploading}
          className="btn btn-primary btn-sm rounded-3 fw-bold"
        >
          {saving ? "Đang lưu..." : isEdit ? "Lưu thay đổi" : "Thêm sản phẩm"}
        </button>
      </div>
    </form>
  );
};

export const AdminPage: React.FC = () => {
  const { state, logoutUser, openModal, closeModal, toast } = useApp();
  const navigate = useNavigate();
  const isAdmin = state.user?.role?.toUpperCase() === "ADMIN";
  const [data, setData] = useState<AdminData>(() => structuredClone(DEFAULT_ADMIN_DATA));
  const [refreshSeq, setRefreshSeq] = useState(0);
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [chartPeriod, setChartPeriod] = useState<"7d" | "6m">("7d");
  const [productSearch, setProductSearch] = useState("");
  const [productCat, setProductCat] = useState("all");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");

  useEffect(() => {
    document.title = "Quản Trị Hệ Thống (Admin) | NEXUS TECH";
  }, []);

  // Load 100% real products, users, orders, and vouchers from PostgreSQL
  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;

    Promise.all([
      productApi.list(),
      adminApi.listUsers(),
      orderApi.listAllAdmin(),
      voucherApi.listAdmin().catch(() => [] as VoucherItem[])
    ])
      .then(
        ([products, users, dbOrders, dbVouchers]: [
          ProductItem[],
          AdminUserSummary[],
          OrderApiRecord[],
          VoucherItem[]
        ]) => {
          if (cancelled) return;
          setData({
            products: products.map(mapDbProductToAdmin),
            orders: dbOrders.map(mapApiOrderToAdmin),
            customers: users.map(mapApiUserToAdmin),
            vouchers: Array.isArray(dbVouchers) ? dbVouchers : []
          });
        }
      )
      .catch(() => {
        toast("Không thể tải dữ liệu từ máy chủ Back-end.", "warning");
      });

    return () => {
      cancelled = true;
    };
  }, [isAdmin, refreshSeq, toast]);

  const totalRevenue = useMemo(
    () =>
      data.orders
        .filter((o) => o.status !== "Đã hủy")
        .reduce((sum, o) => sum + (Number(o.total) || 0), 0),
    [data.orders]
  );
  const lowStockCount = useMemo(
    () => data.products.filter((p) => p.stock <= 5).length,
    [data.products]
  );
  const activeOrdersCount = useMemo(
    () =>
      data.orders.filter((o) => o.status === "Đang giao 2H" || o.status === "Chờ xác nhận").length,
    [data.orders]
  );

  const productCategories = useMemo(() => {
    const base = ["Laptop AI", "Điện thoại", "Tablet", "Smartwatch", "Màn hình", "Phụ kiện"];
    const dynamic = data.products.map((p) => p.category).filter(Boolean);
    return Array.from(new Set([...base, ...dynamic]));
  }, [data.products]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return data.products.filter((p) => {
      const matchQ = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      const matchC = productCat === "all" || p.category === productCat;
      return matchQ && matchC;
    });
  }, [data.products, productCat, productSearch]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return data.orders.filter((o) => {
      const matchS = orderStatusFilter === "all" || o.status === orderStatusFilter;
      const matchQ =
        !q || o.code.toLowerCase().includes(q) || o.customer.toLowerCase().includes(q);
      return matchS && matchQ;
    });
  }, [data.orders, orderSearch, orderStatusFilter]);

  const openProductModal = (existing?: AdminProduct) => {
    const isEdit = Boolean(existing);
    openModal(
      isEdit ? "Chỉnh sửa sản phẩm" : "Thêm sản phẩm mới",
      <ProductFormModalContent
        existing={existing}
        productCategories={productCategories}
        onClose={closeModal}
        onToast={toast}
        onSaved={(mapped, wasEdit) => {
          setData((prev) => ({
            ...prev,
            products: wasEdit
              ? prev.products.map((p) => (p.id === existing!.id ? mapped : p))
              : [mapped, ...prev.products]
          }));
        }}
      />
    );
  };

  const openVoucherCreateModal = () => {
    let code = "";
    let discountAmount = 500000;
    let conditionText = "";
    openModal(
      "Tạo mã Voucher mới",
      <form
        className="d-flex flex-column gap-3"
        onSubmit={async (e) => {
          e.preventDefault();
          const normCode = code.trim().toUpperCase();
          try {
            const created = await voucherApi.createAdmin({
              code: normCode,
              discountAmount: Number(discountAmount) || 0,
              conditionText: conditionText.trim()
            });
            setData((prev) => ({
              ...prev,
              vouchers: [created, ...prev.vouchers]
            }));
            closeModal();
            toast(`Đã phát hành mã giảm giá ${created.code}!`, "success");
          } catch (err) {
            toast(
              err instanceof ApiError ? err.message : "Không thể tạo mã giảm giá.",
              "warning"
            );
          }
        }}
      >
        <div>
          <label className="form-label small fw-bold mb-1">Mã Voucher *</label>
          <div className="nx-input-box">
            <input
              type="text"
              required
              placeholder="VD: SUMMER2025"
              className="text-uppercase font-monospace fw-bold"
              onChange={(e) => (code = e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="form-label small fw-bold mb-1">Số tiền giảm (VNĐ) *</label>
          <div className="nx-input-box">
            <input
              type="number"
              min={10000}
              step={10000}
              required
              defaultValue={discountAmount}
              placeholder="500000"
              onChange={(e) => (discountAmount = parseInt(e.target.value, 10) || 0)}
            />
          </div>
        </div>
        <div>
          <label className="form-label small fw-bold mb-1">Điều kiện áp dụng *</label>
          <div className="nx-input-box">
            <input
              type="text"
              required
              placeholder="VD: Đơn hàng từ 10.000.000₫"
              onChange={(e) => (conditionText = e.target.value)}
            />
          </div>
        </div>
        <div className="d-flex justify-content-end gap-2 pt-1">
          <button
            type="button"
            onClick={closeModal}
            className="btn btn-outline-secondary btn-sm rounded-3 fw-bold"
          >
            Hủy
          </button>
          <button type="submit" className="btn btn-primary btn-sm rounded-3 fw-bold">
            Tạo Voucher
          </button>
        </div>
      </form>
    );
  };

  const chartRows = useMemo(
    () => buildRevenueChartRows(data.orders, chartPeriod),
    [data.orders, chartPeriod]
  );
  const chartMax = Math.max(0, ...chartRows.map((r) => r.amount));
  const buyersCount = useMemo(
    () => data.customers.filter((c) => c.orders > 0).length,
    [data.customers]
  );

  if (!isAdmin) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center bg-surface p-4">
        <div
          className="bg-surface-lowest rounded-4 p-4 p-sm-5 shadow border border-surface text-center"
          style={{ maxWidth: 480, width: "100%" }}
        >
          <div
            className="mx-auto mb-3 rounded-4 d-flex align-items-center justify-content-center"
            style={{ width: 64, height: 64, background: "rgba(2,132,199,0.12)" }}
          >
            <span className="material-symbols-outlined text-primary" style={{ fontSize: 34 }}>
              admin_panel_settings
            </span>
          </div>
          <h1 className="nx-font-display nx-headline-sm fw-bold text-on-surface mb-2">
            {state.user ? "Tài khoản không có quyền Quản trị" : "Yêu cầu đăng nhập Quản trị viên"}
          </h1>
          <p className="nx-body-sm text-on-surface-variant mb-4">
            {state.user
              ? `Bạn đang đăng nhập bằng tài khoản "${state.user.email || state.user.name}" (quyền ${state.user.role || "CUSTOMER"}). Vui lòng đăng nhập bằng tài khoản ADMIN để truy cập Control Center.`
              : "Trang Quản trị NEXUS TECH chỉ dành cho tài khoản có quyền ADMIN."}
          </p>
          <div className="d-flex flex-column gap-2">
            {state.user ? (
              <button
                type="button"
                className="btn btn-primary rounded-3 fw-bold py-2"
                onClick={() => {
                  logoutUser();
                  navigate(`${ROUTES.LOGIN}?next=admin`);
                }}
              >
                Đăng xuất & Đăng nhập tài khoản Admin
              </button>
            ) : (
              <Link
                to={`${ROUTES.LOGIN}?next=admin`}
                className="btn btn-primary rounded-3 fw-bold py-2 text-decoration-none"
              >
                Đăng nhập Quản trị viên
              </Link>
            )}
            <Link
              to={ROUTES.HOME}
              className="btn btn-outline-secondary rounded-3 fw-semibold py-2 text-decoration-none"
            >
              Quay lại trang cửa hàng
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {sidebarOpen && (
        <div
          className="position-fixed top-0 start-0 end-0 bottom-0 bg-dark bg-opacity-50"
          style={{ zIndex: 1040 }}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="nx-admin-shell">
        <aside
          className={`nx-admin-sidebar d-flex flex-column justify-content-between p-3 ${
            sidebarOpen ? "open" : ""
          }`}
        >
          <div>
            <div
              className="d-flex align-items-center justify-content-between px-2 py-2 mb-3 pb-3"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.1)" }}
            >
              <Link className="d-flex align-items-center gap-2 text-decoration-none" to={ROUTES.HOME}>
                <div className="nx-box-10 rounded-3 nx-logo-mark d-flex align-items-center justify-content-center flex-shrink-0">
                  <span className="material-symbols-outlined nx-icon-24 nx-icon-fill">bolt</span>
                </div>
                <div className="d-flex flex-column">
                  <span
                    className="fw-bolder fst-italic lh-1 text-white"
                    style={{ fontSize: "19px", letterSpacing: "-0.03em" }}
                  >
                    NEXUS <span style={{ color: "#38bdf8" }}>ADMIN</span>
                  </span>
                </div>
              </Link>
              <button
                aria-label="Đóng menu"
                className="d-lg-none text-white p-1"
                type="button"
                onClick={() => setSidebarOpen(false)}
              >
                <span className="material-symbols-outlined nx-icon-22">close</span>
              </button>
            </div>

            <div
              className="px-2 mb-2 nx-label-sm text-uppercase fw-bold"
              style={{ color: "rgba(148,163,184,0.75)", letterSpacing: "0.06em" }}
            >
              Điều hành
            </div>
            <nav className="d-flex flex-column gap-1 mb-4">
              {[
                { key: "overview", icon: "space_dashboard", label: "Tổng quan" },
                { key: "products", icon: "inventory_2", label: "Sản phẩm", count: data.products.length },
                { key: "orders", icon: "shopping_bag", label: "Đơn hàng", count: data.orders.length },
                { key: "customers", icon: "group", label: "Khách hàng", count: data.customers.length },
                { key: "vouchers", icon: "confirmation_number", label: "Voucher", count: data.vouchers.length }
              ].map((item) => (
                <button
                  key={item.key}
                  className={`nx-admin-nav-btn ${activeTab === item.key ? "active" : ""}`}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.key);
                    setSidebarOpen(false);
                  }}
                >
                  <span className="d-flex align-items-center gap-2">
                    <span className="material-symbols-outlined nx-icon-20">{item.icon}</span>
                    <span>{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span
                      className="badge rounded-pill"
                      style={{ background: "rgba(56,189,248,0.2)", color: "#7dd3fc" }}
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </div>

          <div className="pt-3 d-flex flex-column gap-2" style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}>
            <div className="px-2 py-1">
              <div className="small fw-bold text-white text-truncate">{state.user?.name}</div>
              <div className="nx-label-sm text-truncate" style={{ color: "rgba(148,163,184,0.85)" }}>
                {state.user?.email} • ADMIN
              </div>
            </div>
            <Link
              to={ROUTES.HOME}
              className="nx-admin-nav-btn text-decoration-none d-flex align-items-center gap-2"
            >
              <span className="material-symbols-outlined nx-icon-20">storefront</span>
              <span>Về trang cửa hàng</span>
            </Link>
            <button
              type="button"
              className="nx-admin-nav-btn d-flex align-items-center gap-2"
              style={{ color: "#fca5a5" }}
              onClick={() => {
                logoutUser();
                toast("Đã đăng xuất khỏi tài khoản Quản trị viên", "info");
                navigate(ROUTES.LOGIN);
              }}
            >
              <span className="material-symbols-outlined nx-icon-20">logout</span>
              <span>Đăng xuất</span>
            </button>
          </div>
        </aside>

        <main className="nx-admin-main p-3 p-lg-4">
          {/* Top Bar */}
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
            <div className="d-flex align-items-center gap-3">
              <button
                aria-label="Mở menu"
                className="btn btn-light d-lg-none rounded-3 p-2"
                type="button"
                onClick={() => setSidebarOpen(true)}
              >
                <span className="material-symbols-outlined nx-icon-22">menu</span>
              </button>
              <div>
                <h1 className="nx-font-display nx-headline-md fw-bolder text-on-surface mb-0">
                  {TAB_TITLES[activeTab]}
                </h1>
                <p className="nx-body-sm text-outline mb-0">
                  Cập nhật dữ liệu theo thời gian thực • NEXUS TECH
                </p>
              </div>
            </div>
            <div className="d-flex align-items-center gap-2">
              <button
                className="btn btn-outline-secondary btn-sm rounded-3 fw-bold d-inline-flex align-items-center gap-1 px-3 py-2"
                type="button"
                onClick={() => {
                  setRefreshSeq((n) => n + 1);
                  toast("Đang đồng bộ dữ liệu mới nhất từ PostgreSQL...", "info");
                }}
              >
                <span className="material-symbols-outlined nx-icon-18">refresh</span>
                <span>Làm mới</span>
              </button>
              <button
                className="btn btn-outline-primary btn-sm rounded-3 fw-bold d-inline-flex align-items-center gap-1 px-3 py-2"
                type="button"
                onClick={() =>
                  toast("Đã xuất báo cáo tổng hợp doanh thu & tồn kho (Excel/PDF)!", "success")
                }
              >
                <span className="material-symbols-outlined nx-icon-18">download</span>
                <span>Xuất báo cáo</span>
              </button>
              <button
                className="btn btn-primary btn-sm rounded-3 fw-bold d-inline-flex align-items-center gap-1 px-3 py-2"
                type="button"
                onClick={() => openProductModal()}
              >
                <span className="material-symbols-outlined nx-icon-18">add</span>
                <span>Thêm sản phẩm</span>
              </button>
            </div>
          </div>

          {/* TAB: OVERVIEW */}
          {activeTab === "overview" && (
            <div className="d-flex flex-column gap-4">
              <div className="d-grid nx-cols-1 nx-cols-sm-2 nx-cols-xl-4 gap-3">
                <div className="bg-surface-lowest rounded-4 p-4 shadow-sm border border-surface">
                  <div className="nx-label-sm text-outline fw-semibold mb-1">Tổng doanh thu</div>
                  <div className="nx-font-display nx-headline-sm fw-bolder text-primary">
                    {formatVND(totalRevenue)}
                  </div>
                  <div className="nx-label-sm text-success fw-semibold mt-1">
                    Tính từ {data.orders.filter((o) => o.status !== "Đã hủy").length} đơn hợp lệ
                  </div>
                </div>
                <div className="bg-surface-lowest rounded-4 p-4 shadow-sm border border-surface">
                  <div className="nx-label-sm text-outline fw-semibold mb-1">Tổng đơn hàng</div>
                  <div className="nx-font-display nx-headline-sm fw-bolder text-on-surface">
                    {data.orders.length} đơn
                  </div>
                  <div className="nx-label-sm text-secondary fw-semibold mt-1">
                    {activeOrdersCount} đơn đang xử lý / giao 2H
                  </div>
                </div>
                <div className="bg-surface-lowest rounded-4 p-4 shadow-sm border border-surface">
                  <div className="nx-label-sm text-outline fw-semibold mb-1">Sản phẩm kinh doanh</div>
                  <div className="nx-font-display nx-headline-sm fw-bolder text-on-surface">
                    {data.products.length} SKU
                  </div>
                  <div className="nx-label-sm text-secondary fw-semibold mt-1">
                    {lowStockCount} sản phẩm sắp hết kho
                  </div>
                </div>
                <div className="bg-surface-lowest rounded-4 p-4 shadow-sm border border-surface">
                  <div className="nx-label-sm text-outline fw-semibold mb-1">Tài khoản đăng ký</div>
                  <div className="nx-font-display nx-headline-sm fw-bolder text-on-surface">
                    {data.customers.length} hội viên
                  </div>
                  <div className="nx-label-sm text-primary fw-semibold mt-1">
                    {buyersCount} khách đã phát sinh đơn hàng
                  </div>
                </div>
              </div>

              <div className="bg-surface-lowest rounded-4 p-4 shadow-sm border border-surface">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <h2 className="nx-title-lg fw-bold text-on-surface mb-0">Biểu đồ doanh thu</h2>
                  <div className="d-inline-flex gap-1 bg-surface-low p-1 rounded-3">
                    {(["7d", "6m"] as const).map((period) => (
                      <button
                        key={period}
                        type="button"
                        className={`px-3 py-1 rounded-2 nx-label-sm ${
                          chartPeriod === period
                            ? "bg-primary text-white fw-bold"
                            : "text-on-surface-variant fw-semibold"
                        }`}
                        onClick={() => setChartPeriod(period)}
                      >
                        {period === "7d" ? "7 ngày" : "6 tháng"}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="nx-admin-chart">
                  {chartRows.map((r) => {
                    const pct =
                      chartMax > 0 && r.amount > 0
                        ? Math.max(12, Math.round((r.amount / chartMax) * 100))
                        : 4;
                    return (
                      <div className="nx-admin-bar-col" key={r.label}>
                        <span
                          className={`nx-label-sm fw-bold ${
                            r.peak
                              ? "text-secondary"
                              : r.amount > 0
                              ? "text-on-surface-variant"
                              : "text-outline"
                          }`}
                        >
                          {r.display}
                        </span>
                        <div className="nx-admin-bar-track">
                          <div
                            className={`nx-admin-bar ${r.peak ? "is-peak" : ""}`}
                            style={{
                              height: `${pct}%`,
                              opacity: r.amount > 0 ? 1 : 0.22
                            }}
                            title={`${r.label}: ${formatVND(r.amount)}`}
                          />
                        </div>
                        <span className="nx-label-sm text-outline fw-semibold">{r.label}</span>
                      </div>
                    );
                  })}
                </div>
                {chartMax === 0 && (
                  <p className="nx-body-sm text-outline text-center mt-3 mb-0">
                    Chưa có đơn hàng phát sinh doanh thu trong giai đoạn này.
                  </p>
                )}
              </div>

              <div className="bg-surface-lowest rounded-4 p-4 shadow-sm border border-surface">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <h2 className="nx-title-lg fw-bold text-on-surface mb-0">Đơn hàng mới nhất</h2>
                  <button
                    className="nx-label-md text-primary fw-semibold"
                    type="button"
                    onClick={() => setActiveTab("orders")}
                  >
                    Xem tất cả →
                  </button>
                </div>
                <div className="table-responsive">
                  <table className="table align-middle mb-0">
                    <thead>
                      <tr className="nx-label-sm text-outline">
                        <th>Mã đơn</th>
                        <th>Khách hàng</th>
                        <th>Sản phẩm</th>
                        <th>Tổng tiền</th>
                        <th>Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.orders.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="text-center py-4 text-outline">
                            Chưa có đơn hàng nào.
                          </td>
                        </tr>
                      ) : (
                        data.orders.slice(0, 4).map((o) => (
                          <tr key={o.code}>
                            <td className="font-monospace fw-bold text-primary">#{o.code}</td>
                            <td className="fw-semibold text-on-surface">{o.customer}</td>
                            <td className="text-on-surface-variant text-truncate" style={{ maxWidth: 240 }}>
                              {o.items}
                            </td>
                            <td className="fw-bolder" style={{ color: "#ea580c" }}>
                              {formatVND(o.total)}
                            </td>
                            <td>
                              <span
                                className="px-2 py-1 rounded-pill nx-label-sm fw-bold text-nowrap"
                                style={getStatusBadgeStyle(o.status)}
                              >
                                {o.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB: PRODUCTS */}
          {activeTab === "products" && (
            <div className="bg-surface-lowest rounded-4 p-4 shadow-sm border border-surface">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                <div className="d-flex flex-wrap gap-2 flex-grow-1">
                  <input
                    className="form-control form-control-sm rounded-3"
                    style={{ maxWidth: 280 }}
                    placeholder="Tìm tên sản phẩm hoặc SKU..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                  />
                  <select
                    className="form-select form-select-sm rounded-3"
                    style={{ maxWidth: 180 }}
                    value={productCat}
                    onChange={(e) => setProductCat(e.target.value)}
                  >
                    <option value="all">Tất cả danh mục</option>
                    {productCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  className="btn btn-primary btn-sm rounded-3 fw-bold"
                  type="button"
                  onClick={() => openProductModal()}
                >
                  + Thêm sản phẩm
                </button>
              </div>

              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr className="nx-label-sm text-outline">
                      <th>Sản phẩm</th>
                      <th>SKU</th>
                      <th>Danh mục</th>
                      <th>Giá bán</th>
                      <th>Tồn kho</th>
                      <th className="text-end">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="text-center py-4 text-outline">
                          Không tìm thấy sản phẩm nào khớp bộ lọc.
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map((p) => (
                        <tr key={p.id}>
                          <td className="fw-bold text-on-surface">
                            <div className="d-flex align-items-center gap-2">
                              <div
                                className="rounded-3 bg-surface-low border border-surface d-flex align-items-center justify-content-center overflow-hidden flex-shrink-0 p-1"
                                style={{ width: 44, height: 44 }}
                              >
                                {p.imageUrl ? (
                                  <img
                                    src={p.imageUrl}
                                    alt={p.name}
                                    loading="lazy"
                                    className="w-100 h-100 nx-object-contain rounded-2"
                                  />
                                ) : (
                                  <span className="material-symbols-outlined text-outline nx-icon-20">
                                    devices
                                  </span>
                                )}
                              </div>
                              <Link
                                to={`${ROUTES.PRODUCT_DETAIL}?id=${encodeURIComponent(p.id)}${
                                  p.slug ? `&slug=${encodeURIComponent(p.slug)}` : ""
                                }`}
                                className="text-on-surface nx-hover-primary text-decoration-none"
                              >
                                {p.name}
                              </Link>
                            </div>
                          </td>
                          <td className="font-monospace nx-label-sm text-outline">{p.sku}</td>
                          <td>
                            <span className="bg-surface-low px-2 py-1 rounded-2 nx-label-sm fw-semibold text-on-surface-variant">
                              {p.category}
                            </span>
                          </td>
                          <td className="fw-bolder" style={{ color: "#ea580c" }}>
                            {formatVND(p.price)}
                          </td>
                          <td>
                            {p.stock === 0 ? (
                              <span className="px-2 py-1 rounded-pill nx-label-sm fw-bold bg-error-container text-error">
                                Hết hàng
                              </span>
                            ) : p.stock <= 5 ? (
                              <span className="px-2 py-1 rounded-pill nx-label-sm fw-bold bg-secondary-soft text-secondary">
                                Sắp hết ({p.stock})
                              </span>
                            ) : (
                              <span className="px-2 py-1 rounded-pill nx-label-sm fw-bold bg-primary-soft text-primary">
                                Còn {p.stock} máy
                              </span>
                            )}
                          </td>
                          <td className="text-end text-nowrap">
                            <button
                              className="px-2 py-1 rounded-2 bg-surface-low nx-hover-bg-high text-primary nx-label-sm fw-bold me-1"
                              type="button"
                              onClick={() => openProductModal(p)}
                            >
                              Sửa
                            </button>
                            <button
                              className="px-2 py-1 rounded-2 bg-surface-low text-error nx-label-sm fw-bold"
                              type="button"
                              onClick={async () => {
                                try {
                                  await productApi.remove(p.id);
                                  setData((prev) => ({
                                    ...prev,
                                    products: prev.products.filter((x) => x.id !== p.id)
                                  }));
                                  toast(`Đã xóa "${p.name}" khỏi Database`, "info");
                                } catch (err) {
                                  const msg =
                                    err instanceof ApiError
                                      ? err.message
                                      : "Không thể xóa sản phẩm khỏi Database.";
                                  toast(msg, "warning");
                                }
                              }}
                            >
                              Xóa
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: ORDERS */}
          {activeTab === "orders" && (
            <div className="bg-surface-lowest rounded-4 p-4 shadow-sm border border-surface">
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                <input
                  className="form-control form-control-sm rounded-3"
                  style={{ maxWidth: 280 }}
                  placeholder="Tìm mã đơn hoặc tên khách..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                />
                <div className="d-flex flex-wrap gap-1">
                  {["all", ...ORDER_STATUSES].map((st) => {
                    const stCount =
                      st === "all"
                        ? data.orders.length
                        : data.orders.filter((o) => o.status === st).length;
                    return (
                      <button
                        key={st}
                        type="button"
                        className={`px-3 py-1 rounded-pill nx-label-sm ${
                          orderStatusFilter === st
                            ? "bg-primary text-white fw-bold"
                            : "bg-surface-low text-on-surface-variant fw-semibold"
                        }`}
                        onClick={() => setOrderStatusFilter(st)}
                      >
                        {st === "all" ? `Tất cả (${stCount})` : `${st} (${stCount})`}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr className="nx-label-sm text-outline">
                      <th>Mã đơn</th>
                      <th>Khách hàng</th>
                      <th>Sản phẩm</th>
                      <th>Thanh toán</th>
                      <th>Tổng tiền</th>
                      <th>Trạng thái</th>
                      <th className="text-end">Chi tiết</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="text-center py-4 text-outline">
                          Không có đơn hàng nào khớp trạng thái này.
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((o) => (
                        <tr key={o.code}>
                          <td className="font-monospace fw-bold text-primary text-nowrap">
                            #{o.code}
                          </td>
                          <td>
                            <div className="fw-bold text-on-surface">{o.customer}</div>
                            <div className="nx-label-sm text-outline">
                              {[o.phone !== "—" ? o.phone : "", o.email].filter(Boolean).join(" • ") || "—"}
                            </div>
                            <div className="nx-label-sm text-outline">{o.date}</div>
                          </td>
                          <td className="text-on-surface-variant" style={{ maxWidth: 220 }}>
                            {o.items}
                          </td>
                          <td>
                            <span className="bg-surface-low px-2 py-1 rounded-2 nx-label-sm fw-semibold">
                              {o.payment}
                            </span>
                          </td>
                          <td className="fw-bolder text-nowrap" style={{ color: "#ea580c" }}>
                            {formatVND(o.total)}
                          </td>
                          <td>
                            <select
                              className="form-select form-select-sm rounded-3 fw-semibold"
                              style={{ minWidth: 140 }}
                              value={o.status}
                              onChange={async (e) => {
                                const nextStatus = e.target.value;
                                try {
                                  await orderApi.updateStatusAdmin(o.code, nextStatus);
                                  setData((prev) => ({
                                    ...prev,
                                    orders: prev.orders.map((x) =>
                                      x.code === o.code ? { ...x, status: nextStatus } : x
                                    )
                                  }));
                                  // Refresh customer order counts/spend & tiers from PostgreSQL
                                  adminApi
                                    .listUsers()
                                    .then((users) => {
                                      setData((prev) => ({
                                        ...prev,
                                        customers: users.map(mapApiUserToAdmin)
                                      }));
                                    })
                                    .catch(() => {});
                                  toast(`Đã chuyển đơn #${o.code} sang "${nextStatus}"`, "success");
                                } catch (err) {
                                  const msg =
                                    err instanceof ApiError
                                      ? err.message
                                      : "Không thể cập nhật trạng thái đơn hàng.";
                                  toast(msg, "warning");
                                }
                              }}
                            >
                              {ORDER_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="text-end">
                            <button
                              className="px-2 py-1 rounded-2 bg-primary-soft text-primary nx-label-sm fw-bold"
                              type="button"
                              onClick={() =>
                                openModal(
                                  `Chi tiết đơn hàng #${o.code}`,
                                  <div className="d-flex flex-column gap-2 small">
                                    <div className="p-3 rounded-3 bg-surface-low d-flex justify-content-between">
                                      <span>Khách hàng:</span>
                                      <strong>
                                        {o.customer} ({o.phone})
                                      </strong>
                                    </div>
                                    {o.email && (
                                      <div className="p-3 rounded-3 bg-surface-low d-flex justify-content-between">
                                        <span>Email tài khoản:</span>
                                        <strong>{o.email}</strong>
                                      </div>
                                    )}
                                    {o.address && (
                                      <div className="p-3 rounded-3 bg-surface-low">
                                        <div className="text-outline mb-1">Địa chỉ giao hàng:</div>
                                        <strong>{o.address}</strong>
                                      </div>
                                    )}
                                    <div className="p-3 rounded-3 bg-surface-low d-flex justify-content-between">
                                      <span>Ngày đặt:</span>
                                      <strong>{o.date}</strong>
                                    </div>
                                    <div className="p-3 rounded-3 bg-surface-low d-flex justify-content-between">
                                      <span>Thanh toán:</span>
                                      <strong>{o.payment}</strong>
                                    </div>
                                    <div className="p-3 rounded-3 bg-surface-low">
                                      <div className="text-outline mb-1">Sản phẩm:</div>
                                      <strong>{o.items}</strong>
                                    </div>
                                    {o.voucherDiscount && o.voucherDiscount > 0 ? (
                                      <div className="p-3 rounded-3 bg-surface-low d-flex justify-content-between text-success">
                                        <span>Giảm giá Voucher ({o.voucherCode}):</span>
                                        <strong>-{formatVND(o.voucherDiscount)}</strong>
                                      </div>
                                    ) : null}
                                    <div className="p-3 rounded-3 bg-surface-low d-flex justify-content-between align-items-center">
                                      <span>Tổng cộng:</span>
                                      <strong style={{ color: "#ea580c", fontSize: "1.15rem" }}>
                                        {formatVND(o.total)}
                                      </strong>
                                    </div>
                                  </div>
                                )
                              }
                            >
                              Xem
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: CUSTOMERS */}
          {activeTab === "customers" && (
            <div className="bg-surface-lowest rounded-4 p-4 shadow-sm border border-surface">
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr className="nx-label-sm text-outline">
                      <th>Khách hàng</th>
                      <th>Liên hệ</th>
                      <th>Hạng</th>
                      <th>Số đơn</th>
                      <th>Tổng chi tiêu</th>
                      <th className="text-end">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.customers.map((c) => {
                      const initials = c.name
                        .split(" ")
                        .slice(-2)
                        .map((w) => w[0])
                        .join("")
                        .toUpperCase();
                      const tierClass =
                        c.tier === "ADMIN"
                          ? "bg-primary text-white"
                          : c.tier.includes("Kim Cương")
                          ? "bg-secondary-fixed text-on-secondary-fixed"
                          : c.tier.includes("Vàng")
                          ? "bg-primary-soft text-primary"
                          : "bg-surface-high text-on-surface-variant";
                      return (
                        <tr key={c.id}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <div className="nx-box-9 rounded-pill bg-primary-soft text-primary fw-bold d-flex align-items-center justify-content-center flex-shrink-0">
                                {initials}
                              </div>
                              <span className="fw-bold text-on-surface">{c.name}</span>
                            </div>
                          </td>
                          <td>
                            <div className="text-on-surface">{c.email}</div>
                            <div className="nx-label-sm text-outline">{c.phone}</div>
                          </td>
                          <td>
                            <span className={`px-2 py-1 rounded-pill nx-label-sm fw-bold ${tierClass}`}>
                              {c.tier}
                            </span>
                          </td>
                          <td className="fw-semibold">{c.orders} đơn</td>
                          <td className="fw-bolder" style={{ color: "#ea580c" }}>
                            {formatVND(c.spent)}
                          </td>
                          <td className="text-end">
                            <button
                              className="px-2 py-1 rounded-2 bg-surface-low nx-hover-bg-high text-primary nx-label-sm fw-bold"
                              type="button"
                              onClick={() =>
                                toast(`Đã gửi mã ưu đãi VIP 500.000₫ tới ${c.name}!`, "success")
                              }
                            >
                              Tặng Voucher
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: VOUCHERS */}
          {activeTab === "vouchers" && (
            <div className="bg-surface-lowest rounded-4 p-4 shadow-sm border border-surface">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h2 className="nx-title-lg fw-bold text-on-surface mb-0">Danh sách mã khuyến mãi</h2>
                <button
                  className="btn btn-primary btn-sm rounded-3 fw-bold"
                  type="button"
                  onClick={openVoucherCreateModal}
                >
                  + Tạo Voucher
                </button>
              </div>
              <div className="d-grid nx-cols-1 nx-cols-md-2 gap-3">
                {data.vouchers.length === 0 ? (
                  <div
                    className="text-center py-4 text-outline small"
                    style={{ gridColumn: "1 / -1" }}
                  >
                    Chưa có mã khuyến mãi nào trong hệ thống. Bấm "+ Tạo Voucher" để phát hành mới.
                  </div>
                ) : (
                  data.vouchers.map((v) => (
                    <div
                      key={v.id}
                      className="p-3 rounded-4 border border-surface bg-surface-low d-flex align-items-center justify-content-between gap-3"
                    >
                      <div className="d-flex align-items-center gap-3">
                        <div
                          className={`nx-box-12 rounded-3 ${
                            v.active ? "bg-primary text-white" : "bg-surface-high text-outline"
                          } d-flex align-items-center justify-content-center flex-shrink-0`}
                        >
                          <span className="material-symbols-outlined nx-icon-22">
                            confirmation_number
                          </span>
                        </div>
                        <div>
                          <div className="d-flex align-items-center gap-2">
                            <span className="font-monospace fw-bolder text-on-surface">{v.code}</span>
                            <span
                              className={`nx-label-sm fw-bold ${
                                v.active ? "text-secondary" : "text-outline"
                              }`}
                            >
                              Giảm {formatVND(v.discountAmount)}
                            </span>
                          </div>
                          <div className="nx-body-sm text-on-surface-variant">
                            {v.conditionText || "Áp dụng tại bước Thanh toán"}
                          </div>
                          <div className="nx-label-sm text-outline">
                            Đã sử dụng: <strong>{v.used}</strong> lượt
                          </div>
                        </div>
                      </div>
                      <div className="d-flex align-items-center gap-2 flex-shrink-0">
                        <div className="form-check form-switch m-0">
                          <input
                            className="form-check-input nx-cursor-pointer"
                            type="checkbox"
                            checked={v.active}
                            style={{ width: "2.5rem", height: "1.35rem" }}
                            onChange={async () => {
                              try {
                                const updated = await voucherApi.toggleAdmin(v.id);
                                setData((prev) => ({
                                  ...prev,
                                  vouchers: prev.vouchers.map((item) =>
                                    item.id === v.id ? updated : item
                                  )
                                }));
                                toast(
                                  `${updated.active ? "Đã bật" : "Đã tạm dừng"} mã ${updated.code}`,
                                  updated.active ? "success" : "info"
                                );
                              } catch (err) {
                                toast(
                                  err instanceof ApiError
                                    ? err.message
                                    : "Không thể cập nhật trạng thái voucher.",
                                  "warning"
                                );
                              }
                            }}
                          />
                        </div>
                        <button
                          type="button"
                          title="Xóa voucher"
                          aria-label={`Xóa voucher ${v.code}`}
                          className="p-2 rounded-3 bg-surface-lowest text-danger border-0 nx-transition"
                          onClick={async () => {
                            try {
                              await voucherApi.removeAdmin(v.id);
                              setData((prev) => ({
                                ...prev,
                                vouchers: prev.vouchers.filter((item) => item.id !== v.id)
                              }));
                              toast(`Đã xóa mã giảm giá ${v.code}`, "info");
                            } catch (err) {
                              toast(
                                err instanceof ApiError
                                  ? err.message
                                  : "Không thể xóa voucher.",
                                "warning"
                              );
                            }
                          }}
                        >
                          <span className="material-symbols-outlined nx-icon-18">delete</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </>
  );
};
