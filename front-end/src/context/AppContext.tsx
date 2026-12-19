import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "../routes/routes";
import {
  addressApi,
  authApi,
  cartApi,
  clearAccessToken,
  getAccessToken,
  orderApi,
  voucherApi
} from "../services/api";
import type {
  AddressItem,
  AppState,
  CartItem,
  OrderRecord,
  ShippingInfo,
  ToastItem,
  ToastType,
  UserInfo,
  VoucherItem
} from "../types";

const STORAGE_KEY = "nexus_tech_state_v2";

const DEFAULT_STATE: AppState = {
  city: "Hồ Chí Minh",
  user: null,
  voucher: {
    code: "",
    discount: 0,
    applied: false
  },
  cart: [],
  shipping: {
    fullName: "",
    phone: "",
    email: "",
    address: "",
    method: "express",
    fee: 0
  },
  paymentMethod: "vietqr",
  addresses: [],
  orders: []
};

export function formatVND(amount: number | string | undefined): string {
  const num = Number(amount) || 0;
  return num.toLocaleString("vi-VN") + "₫";
}

export function parseVND(text?: string | null): number {
  if (!text) return 0;
  const digits = String(text).replace(/[^\d]/g, "");
  return parseInt(digits, 10) || 0;
}

export interface MembershipTierInfo {
  name: string;
  badge: string;
  subtitle: string;
  progressPct: number;
  nextTierName: string | null;
  remainingToNext: number;
}

export function getMembershipTier(totalSpent: number): MembershipTierInfo {
  const spent = Math.max(0, Number(totalSpent) || 0);
  if (spent >= 80_000_000) {
    return {
      name: "VIP Kim Cương",
      badge: "VIP Kim Cương",
      subtitle: "Elite Tier 3 (Đặc quyền tối cao)",
      progressPct: 100,
      nextTierName: null,
      remainingToNext: 0
    };
  }
  if (spent >= 30_000_000) {
    return {
      name: "Thành viên Vàng",
      badge: "Hạng Vàng",
      subtitle: "Gold Tier 2 (Ưu tiên bảo hành & giao 2H)",
      progressPct: Math.min(99, Math.round(((spent - 30_000_000) / 50_000_000) * 100)),
      nextTierName: "VIP Kim Cương",
      remainingToNext: 80_000_000 - spent
    };
  }
  if (spent >= 10_000_000) {
    return {
      name: "Thành viên Bạc",
      badge: "Hạng Bạc",
      subtitle: "Silver Tier 1 (Tích điểm hoàn tiền 1%)",
      progressPct: Math.min(99, Math.round(((spent - 10_000_000) / 20_000_000) * 100)),
      nextTierName: "Thành viên Vàng",
      remainingToNext: 30_000_000 - spent
    };
  }
  return {
    name: "Thành viên Mới",
    badge: "Thành viên Mới",
    subtitle: "NEXUS Member (Mua sắm để tích lũy thăng hạng)",
    progressPct: Math.min(99, Math.round((spent / 10_000_000) * 100)),
    nextTierName: "Thành viên Bạc",
    remainingToNext: 10_000_000 - spent
  };
}

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    return Object.assign(structuredClone(DEFAULT_STATE), parsed);
  } catch {
    return structuredClone(DEFAULT_STATE);
  }
}

export interface GlobalModalConfig {
  title: string;
  content: React.ReactNode;
}

interface AppContextValue {
  state: AppState;
  vouchers: VoucherItem[];
  toasts: ToastItem[];
  modal: GlobalModalConfig | null;
  cartCount: number;
  cartTotals: {
    listTotal: number;
    directDiscount: number;
    subtotal: number;
    discount: number;
    shippingFee: number;
    vatFee: number;
    total: number;
    selectedCount: number;
  };
  toast: (message: string, type?: ToastType) => void;
  dismissToast: (id: string) => void;
  openModal: (title: string, content: React.ReactNode) => void;
  closeModal: () => void;
  openCityModal: () => void;
  openVoucherModal: () => void;
  setCity: (city: string) => void;
  loginUser: (userInfo: Partial<UserInfo>) => UserInfo;
  logoutUser: () => void;
  addToCart: (product: Partial<CartItem> & { name: string }) => void;
  updateCartQty: (index: number, delta: number) => void;
  removeCartItem: (index: number) => void;
  toggleCartItemSelected: (index: number) => void;
  toggleSelectAllCart: (selected: boolean) => void;
  clearCart: () => void;
  applyVoucher: (code: string) => { ok: boolean; discount?: number; code?: string; message?: string };
  removeVoucher: () => void;
  saveShipping: (data: Partial<ShippingInfo>) => void;
  setPaymentMethod: (method: string) => void;
  placeOrder: () => OrderRecord;
  cancelOrder: (code: string) => void;
  addAddress: (addr: Omit<AddressItem, "id"> & { id?: string }) => Promise<void>;
  removeAddress: (id: string) => Promise<void>;
  setDefaultAddress: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [vouchers, setVouchers] = useState<VoucherItem[]>([]);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [modal, setModal] = useState<GlobalModalConfig | null>(null);

  // Load live active vouchers from PostgreSQL
  useEffect(() => {
    let cancelled = false;
    voucherApi
      .listPublic()
      .then((list) => {
        if (!cancelled && Array.isArray(list)) {
          setVouchers(list);
        }
      })
      .catch(() => {
        // leave empty if backend is unreachable
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota error
    }
  }, [state]);

  const toast = useCallback((message: string, type: ToastType = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const openModal = useCallback((title: string, content: React.ReactNode) => {
    setModal({ title, content });
  }, []);

  const closeModal = useCallback(() => {
    setModal(null);
  }, []);

  const loginUser = useCallback((userInfo: Partial<UserInfo>): UserInfo => {
    const normalized: UserInfo = {
      id: userInfo.id,
      name: userInfo.name || userInfo.fullName || "Thành viên NEXUS",
      phone: userInfo.phone || "",
      email: userInfo.email || "",
      role: userInfo.role || "CUSTOMER",
      tier: userInfo.tier || "NEXUS MEMBER"
    };
    setState((prev) => {
      const switchedUser =
        prev.user?.id !== undefined &&
        normalized.id !== undefined &&
        prev.user.id !== normalized.id;
      const differentEmail =
        prev.user?.email &&
        normalized.email &&
        prev.user.email.toLowerCase() !== normalized.email.toLowerCase();

      const nextShipping: ShippingInfo = {
        ...prev.shipping,
        fullName:
          switchedUser || differentEmail || !prev.shipping.fullName
            ? normalized.name
            : prev.shipping.fullName,
        phone:
          switchedUser || differentEmail || !prev.shipping.phone
            ? normalized.phone
            : prev.shipping.phone,
        email:
          switchedUser || differentEmail || !prev.shipping.email
            ? normalized.email
            : prev.shipping.email
      };

      if (switchedUser || differentEmail) {
        return {
          ...prev,
          user: normalized,
          shipping: nextShipping,
          addresses: [],
          orders: [],
          lastOrder: undefined,
          voucher: { ...prev.voucher, applied: false }
        };
      }
      return { ...prev, user: normalized, shipping: nextShipping };
    });
    return normalized;
  }, []);

  const logoutUser = useCallback(() => {
    if (getAccessToken()) {
      authApi.logout().catch(() => undefined);
    }
    clearAccessToken();
    setState((prev) => ({
      ...prev,
      user: null,
      addresses: [],
      orders: [],
      lastOrder: undefined,
      voucher: { ...prev.voucher, applied: false }
    }));
  }, []);

  // Sync current user with backend if JWT token exists
  useEffect(() => {
    const token = getAccessToken();
    if (!token) return;
    authApi
      .me()
      .then((u) => {
        if (u) loginUser(u);
      })
      .catch((err) => {
        if (err?.status === 401) {
          logoutUser();
        }
      });
  }, [loginUser, logoutUser]);

  // Sync user's orders from PostgreSQL whenever logged-in user changes
  useEffect(() => {
    if (!state.user?.id || !getAccessToken()) return;
    let cancelled = false;
    orderApi
      .listMine()
      .then((dbOrders) => {
        if (cancelled || !Array.isArray(dbOrders)) return;
        const mapped: OrderRecord[] = dbOrders.map((o) => ({
          code: o.code,
          date: o.date,
          status: o.status,
          subtotal: o.subtotal,
          voucherCode: o.voucherCode || undefined,
          voucherDiscount: o.voucherDiscount,
          shippingFee: o.shippingFee,
          vatFee: o.vatFee,
          total: o.total,
          paymentMethod: o.paymentMethod,
          shipping: {
            fullName: o.customerName,
            phone: o.customerPhone || "",
            email: o.customerEmail || "",
            address: o.shippingAddress || "",
            fee: o.shippingFee,
            vatFee: o.vatFee
          },
          items: o.items || []
        }));
        setState((prev) => ({
          ...prev,
          orders: mapped,
          lastOrder: mapped[0]
        }));
      })
      .catch(() => {
        // Do not leak another user's cached orders on failure
      });
    return () => {
      cancelled = true;
    };
  }, [state.user?.id]);

  // Sync user's addresses from PostgreSQL whenever logged-in user changes
  useEffect(() => {
    if (!state.user?.id || !getAccessToken()) return;
    let cancelled = false;
    addressApi
      .list()
      .then((dbAddresses) => {
        if (cancelled || !Array.isArray(dbAddresses)) return;
        const normalized: AddressItem[] = dbAddresses.map((a) => ({
          id: String(a.id),
          label: a.label || "Nhà riêng",
          name: a.name,
          phone: a.phone,
          address: a.address,
          isDefault: Boolean(a.isDefault)
        }));
        setState((prev) => ({ ...prev, addresses: normalized }));
      })
      .catch(() => {
        // ignore if unreachable
      });
    return () => {
      cancelled = true;
    };
  }, [state.user?.id]);

  // Sync user's cart with Back-end Redis when user logs in
  const cartHydratedUserIdRef = useRef<number | null>(null);
  useEffect(() => {
    const userId = state.user?.id;
    if (!userId || !getAccessToken()) {
      cartHydratedUserIdRef.current = null;
      return;
    }
    if (cartHydratedUserIdRef.current === userId) return;

    let cancelled = false;
    cartApi
      .get()
      .then((serverCart) => {
        if (cancelled) return;
        cartHydratedUserIdRef.current = userId;
        if (!Array.isArray(serverCart) || serverCart.length === 0) {
          return;
        }
        setState((prev) => {
          const merged = [...serverCart];
          for (const localItem of prev.cart) {
            const exists = merged.find(
              (s) => s.name === localItem.name && (s.variant || "") === (localItem.variant || "")
            );
            if (!exists) {
              merged.push(localItem);
            }
          }
          return { ...prev, cart: merged };
        });
      })
      .catch(() => {
        cartHydratedUserIdRef.current = userId;
      });

    return () => {
      cancelled = true;
    };
  }, [state.user?.id]);

  // Debounce-sync cart changes to Back-end Redis whenever logged in
  useEffect(() => {
    const userId = state.user?.id;
    if (!userId || !getAccessToken() || cartHydratedUserIdRef.current !== userId) {
      return;
    }
    const timer = window.setTimeout(() => {
      cartApi.sync(state.cart).catch(() => {
        // ignore transient network errors
      });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [state.cart, state.user?.id]);

  // Listen to global 401 event from Axios interceptor
  useEffect(() => {
    const onUnauthorized = () => logoutUser();
    window.addEventListener("nexus:unauthorized", onUnauthorized);
    return () => window.removeEventListener("nexus:unauthorized", onUnauthorized);
  }, [logoutUser]);

  const setCity = useCallback((city: string) => {
    setState((prev) => ({ ...prev, city }));
  }, []);

  const addToCart = useCallback((product: Partial<CartItem> & { name: string }) => {
    setState((prev) => {
      const id =
        product.id ||
        product.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
      const existingIdx = prev.cart.findIndex((i) => i.id === id);
      const nextCart = [...prev.cart];
      if (existingIdx >= 0) {
        nextCart[existingIdx] = {
          ...nextCart[existingIdx],
          name: product.name || nextCart[existingIdx].name,
          variant: product.variant || nextCart[existingIdx].variant,
          price: product.price ?? nextCart[existingIdx].price,
          originalPrice: product.originalPrice ?? nextCart[existingIdx].originalPrice,
          qty: nextCart[existingIdx].qty + (product.qty || 1),
          selected: true
        };
      } else {
        nextCart.push({
          id,
          name: product.name || "Sản phẩm công nghệ NEXUS",
          variant: product.variant || "Chính hãng VN/A",
          price: product.price ?? 29990000,
          originalPrice: product.originalPrice ?? product.price ?? 32990000,
          qty: product.qty || 1,
          selected: true
        });
      }
      return { ...prev, cart: nextCart };
    });
  }, []);

  const updateCartQty = useCallback((index: number, delta: number) => {
    setState((prev) => {
      if (!prev.cart[index]) return prev;
      const nextCart = [...prev.cart];
      nextCart[index] = {
        ...nextCart[index],
        qty: Math.max(1, nextCart[index].qty + delta)
      };
      return { ...prev, cart: nextCart };
    });
  }, []);

  const removeCartItem = useCallback((index: number) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((_, idx) => idx !== index)
    }));
  }, []);

  const toggleCartItemSelected = useCallback((index: number) => {
    setState((prev) => {
      if (!prev.cart[index]) return prev;
      const nextCart = [...prev.cart];
      nextCart[index] = {
        ...nextCart[index],
        selected: nextCart[index].selected === false
      };
      return { ...prev, cart: nextCart };
    });
  }, []);

  const toggleSelectAllCart = useCallback((selected: boolean) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.map((item) => ({ ...item, selected }))
    }));
  }, []);

  const clearCart = useCallback(() => {
    setState((prev) => ({
      ...prev,
      cart: [],
      voucher: { ...prev.voucher, applied: false }
    }));
  }, []);

  const applyVoucher = useCallback(
    (code: string) => {
      const normalized = String(code || "").trim().toUpperCase();
      const matched = vouchers.find(
        (v) => v.active && v.code.toUpperCase() === normalized
      );
      if (matched) {
        setState((prev) => ({
          ...prev,
          voucher: { code: matched.code, discount: matched.discountAmount, applied: true }
        }));
        return { ok: true, discount: matched.discountAmount, code: matched.code };
      }
      const availableCodes = vouchers
        .filter((v) => v.active)
        .map((v) => v.code)
        .slice(0, 4)
        .join(", ");
      return {
        ok: false,
        message: availableCodes
          ? `Mã giảm giá không hợp lệ hoặc đã tạm dừng. Thử: ${availableCodes}`
          : "Mã giảm giá không hợp lệ hoặc hiện chưa có voucher khả dụng."
      };
    },
    [vouchers]
  );

  const removeVoucher = useCallback(() => {
    setState((prev) => ({
      ...prev,
      voucher: { ...prev.voucher, applied: false }
    }));
  }, []);

  const saveShipping = useCallback((data: Partial<ShippingInfo>) => {
    setState((prev) => ({
      ...prev,
      shipping: { ...prev.shipping, ...data }
    }));
  }, []);

  const setPaymentMethod = useCallback((method: string) => {
    setState((prev) => ({ ...prev, paymentMethod: method }));
  }, []);

  const cartCount = useMemo(
    () => state.cart.reduce((sum, item) => sum + (item.qty || 1), 0),
    [state.cart]
  );

  const cartTotals = useMemo(() => {
    const selectedItems = state.cart.filter((i) => i.selected !== false);
    const selectedCount = selectedItems.reduce((sum, i) => sum + (i.qty || 1), 0);
    const subtotal = selectedItems.reduce((sum, i) => sum + i.price * (i.qty || 1), 0);
    const listTotal = selectedItems.reduce(
      (sum, i) =>
        sum + (i.originalPrice && i.originalPrice > i.price ? i.originalPrice : i.price) * (i.qty || 1),
      0
    );
    const directDiscount = Math.max(0, listTotal - subtotal);
    const discount =
      selectedItems.length > 0 && state.voucher?.applied
        ? Math.min(subtotal, state.voucher.discount)
        : 0;
    const shippingFee = selectedItems.length > 0 ? state.shipping?.fee || 0 : 0;
    const baseAfterDiscount = Math.max(0, subtotal - discount + shippingFee);
    const vatFee =
      selectedItems.length > 0 && state.shipping?.vatEnabled
        ? Math.round(baseAfterDiscount * 0.1)
        : 0;
    return {
      listTotal,
      directDiscount,
      subtotal,
      discount,
      shippingFee,
      vatFee,
      total: baseAfterDiscount + vatFee,
      selectedCount
    };
  }, [state.cart, state.voucher, state.shipping]);

  const placeOrder = useCallback((): OrderRecord => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const code = `NX-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;
    const selectedItems = state.cart.filter((i) => i.selected !== false);
    const orderedItems = selectedItems.map((c) => ({
      id: c.id,
      name: c.name,
      variant: c.variant,
      qty: c.qty || 1,
      price: c.price
    }));
    const appliedVoucherCode =
      state.voucher?.applied && cartTotals.discount > 0 ? state.voucher.code : undefined;
    const order: OrderRecord = {
      code,
      date: `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`,
      status: "Đã xác nhận",
      subtotal: cartTotals.subtotal,
      voucherCode: appliedVoucherCode,
      voucherDiscount: cartTotals.discount,
      shippingFee: cartTotals.shippingFee,
      vatFee: cartTotals.vatFee,
      total: cartTotals.total,
      paymentMethod: state.paymentMethod || "vietqr",
      shipping: {
        ...state.shipping,
        vatFee: cartTotals.vatFee
      },
      items: orderedItems
    };
    setState((prev) => ({
      ...prev,
      orders: [order, ...prev.orders],
      lastOrder: order,
      cart: prev.cart.filter((i) => i.selected === false),
      voucher: { ...prev.voucher, applied: false }
    }));

    if (getAccessToken()) {
      orderApi
        .create({
          code: order.code,
          customerName: state.shipping?.fullName || state.user?.name || "Khách hàng NEXUS",
          customerEmail: state.shipping?.email || state.user?.email || undefined,
          customerPhone: state.shipping?.phone || state.user?.phone || undefined,
          shippingAddress: state.shipping?.address || undefined,
          paymentMethod: order.paymentMethod,
          subtotal: order.subtotal,
          voucherCode: order.voucherCode,
          voucherDiscount: order.voucherDiscount,
          shippingFee: order.shippingFee,
          vatFee: order.vatFee,
          total: order.total,
          items: orderedItems
        })
        .catch(() => {
          // Keep local order if backend is unreachable
        });
    }

    return order;
  }, [
    cartTotals.discount,
    cartTotals.shippingFee,
    cartTotals.subtotal,
    cartTotals.total,
    cartTotals.vatFee,
    state.cart,
    state.paymentMethod,
    state.shipping,
    state.user?.email,
    state.user?.name,
    state.user?.phone,
    state.voucher
  ]);

  const cancelOrder = useCallback((code: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.code === code ? { ...o, status: "Đã hủy" } : o
      ),
      lastOrder:
        prev.lastOrder && prev.lastOrder.code === code
          ? { ...prev.lastOrder, status: "Đã hủy" }
          : prev.lastOrder
    }));
    if (getAccessToken()) {
      orderApi.cancel(code).catch(() => {
        // ignore if backend order doesn't exist
      });
    }
  }, []);

  const addAddress = useCallback(
    async (addr: Omit<AddressItem, "id"> & { id?: string }) => {
      if (getAccessToken()) {
        const created = await addressApi.create({
          label: addr.label || "Nhà riêng",
          name: addr.name,
          phone: addr.phone,
          address: addr.address,
          isDefault: Boolean(addr.isDefault)
        });
        const freshList = await addressApi.list().catch(() => null);
        if (Array.isArray(freshList)) {
          setState((prev) => ({
            ...prev,
            addresses: freshList.map((a) => ({
              id: String(a.id),
              label: a.label || "Nhà riêng",
              name: a.name,
              phone: a.phone,
              address: a.address,
              isDefault: Boolean(a.isDefault)
            }))
          }));
          return;
        }
        setState((prev) => {
          const base = created.isDefault
            ? prev.addresses.map((a) => ({ ...a, isDefault: false }))
            : [...prev.addresses];
          return {
            ...prev,
            addresses: [
              ...base,
              {
                id: String(created.id),
                label: created.label,
                name: created.name,
                phone: created.phone,
                address: created.address,
                isDefault: Boolean(created.isDefault)
              }
            ]
          };
        });
        return;
      }

      setState((prev) => {
        const existing = addr.isDefault
          ? prev.addresses.map((a) => ({ ...a, isDefault: false }))
          : [...prev.addresses];
        existing.push({
          id: addr.id || `addr-${Date.now()}`,
          label: addr.label || "Nhà riêng",
          name: addr.name,
          phone: addr.phone,
          address: addr.address,
          isDefault: Boolean(addr.isDefault) || existing.length === 0
        });
        return { ...prev, addresses: existing };
      });
    },
    []
  );

  const removeAddress = useCallback(async (id: string) => {
    if (getAccessToken()) {
      await addressApi.remove(id);
    }
    setState((prev) => ({
      ...prev,
      addresses: prev.addresses.filter((a) => String(a.id) !== String(id))
    }));
  }, []);

  const setDefaultAddress = useCallback(async (id: string) => {
    if (getAccessToken()) {
      await addressApi.setDefault(id);
    }
    setState((prev) => ({
      ...prev,
      addresses: prev.addresses.map((a) => ({
        ...a,
        isDefault: String(a.id) === String(id)
      }))
    }));
  }, []);

  const openCityModal = useCallback(() => {
    const cities = ["Hồ Chí Minh", "Hà Nội", "Đà Nẵng", "Cần Thơ", "Hải Phòng", "Bình Dương"];
    openModal(
      "Chọn khu vực giao hàng",
      <div>
        <p className="small text-outline mb-3">
          Giá sản phẩm và tồn kho sẽ hiển thị theo khu vực bạn chọn.
        </p>
        {cities.map((city) => {
          const isCurrent = city === state.city;
          return (
            <button
              key={city}
              type="button"
              onClick={() => {
                setCity(city);
                closeModal();
                toast(`Đã chuyển khu vực giao hàng sang ${city}`, "success");
              }}
              className={`w-100 d-flex align-items-center justify-content-between px-3 py-2 rounded-3 border mb-2 text-start small fw-semibold nx-transition ${
                isCurrent
                  ? "border-primary bg-primary-soft text-primary"
                  : "border-outline-variant text-on-surface nx-hover-bg-container"
              }`}
            >
              <span className="d-flex align-items-center gap-2">
                <span className="material-symbols-outlined nx-icon-18">location_on</span>
                {city}
              </span>
              {isCurrent && <span className="badge bg-primary rounded-pill">Đang chọn</span>}
            </button>
          );
        })}
      </div>
    );
  }, [closeModal, openModal, setCity, state.city, toast]);

  const openVoucherModal = useCallback(() => {
    const isPaymentPage = window.location.pathname === ROUTES.CHECKOUT_PAYMENT;
    const activeVouchers = vouchers.filter((v) => v.active);
    openModal(
      "Kho Voucher NEXUS TECH",
      <div>
        <p className="small text-on-surface-variant mb-3">
          {isPaymentPage
            ? "Chọn mã giảm giá để áp dụng trực tiếp cho đơn thanh toán này."
            : "Mã giảm giá chỉ áp dụng tại bước Thanh toán. Chọn sản phẩm ngay để sử dụng ưu đãi!"}
        </p>
        {activeVouchers.length === 0 ? (
          <p className="small text-outline text-center py-3 mb-0">
            Hiện chưa có mã giảm giá nào đang hoạt động.
          </p>
        ) : (
          activeVouchers.map((v) => (
            <div
              key={v.id}
              className="d-flex align-items-center justify-content-between gap-3 p-3 rounded-3 bg-surface-low border border-outline-variant mb-2"
            >
              <div>
                <div className="d-flex align-items-center gap-2">
                  <span className="fw-bold text-primary small font-monospace">{v.code}</span>
                  <span className="badge rounded-pill bg-secondary-container text-white">
                    -{formatVND(v.discountAmount)}
                  </span>
                </div>
                <p className="nx-body-sm text-on-surface-variant mt-1 mb-0">
                  {v.conditionText || `Giảm ${formatVND(v.discountAmount)} khi thanh toán`}
                </p>
              </div>
              {isPaymentPage ? (
                <button
                  type="button"
                  onClick={() => {
                    const res = applyVoucher(v.code);
                    if (res.ok) {
                      closeModal();
                      toast(`Đã áp dụng mã ${v.code} (-${formatVND(res.discount)})`, "success");
                    }
                  }}
                  className="btn btn-primary btn-sm rounded-3 fw-bold flex-shrink-0"
                >
                  Áp dụng
                </button>
              ) : (
                <Link
                  to={ROUTES.PRODUCTS}
                  onClick={() => {
                    closeModal();
                    toast(
                      `Mã ${v.code} chỉ áp dụng khi thanh toán — mời bạn chọn mua sản phẩm!`,
                      "info"
                    );
                  }}
                  className="btn btn-primary btn-sm rounded-3 fw-bold flex-shrink-0 text-decoration-none"
                >
                  Mua ngay
                </Link>
              )}
            </div>
          ))
        )}
      </div>
    );
  }, [applyVoucher, closeModal, openModal, toast, vouchers]);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      vouchers,
      toasts,
      modal,
      cartCount,
      cartTotals,
      toast,
      dismissToast,
      openModal,
      closeModal,
      openCityModal,
      openVoucherModal,
      setCity,
      loginUser,
      logoutUser,
      addToCart,
      updateCartQty,
      removeCartItem,
      toggleCartItemSelected,
      toggleSelectAllCart,
      clearCart,
      applyVoucher,
      removeVoucher,
      saveShipping,
      setPaymentMethod,
      placeOrder,
      cancelOrder,
      addAddress,
      removeAddress,
      setDefaultAddress
    }),
    [
      state,
      vouchers,
      toasts,
      modal,
      cartCount,
      cartTotals,
      toast,
      dismissToast,
      openModal,
      closeModal,
      openCityModal,
      openVoucherModal,
      setCity,
      loginUser,
      logoutUser,
      addToCart,
      updateCartQty,
      removeCartItem,
      toggleCartItemSelected,
      toggleSelectAllCart,
      clearCart,
      applyVoucher,
      removeVoucher,
      saveShipping,
      setPaymentMethod,
      placeOrder,
      cancelOrder,
      addAddress,
      removeAddress,
      setDefaultAddress
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
