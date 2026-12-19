export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  timestamp?: string;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface UserInfo {
  id?: number;
  name: string;
  fullName?: string;
  phone: string;
  email: string;
  role?: string;
  tier?: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType?: string;
  user: UserInfo;
}

export interface LoginPayload {
  identifier: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  identifier: string;
  password: string;
}

export interface CartItem {
  id: string;
  name: string;
  variant: string;
  price: number;
  originalPrice: number;
  qty: number;
  selected: boolean;
}

export interface VoucherState {
  code: string;
  discount: number;
  applied: boolean;
}

export interface ShippingInfo {
  fullName: string;
  phone: string;
  email?: string;
  address: string;
  method?: string;
  fee?: number;
  vatEnabled?: boolean;
  vatFee?: number;
}

export interface AddressItem {
  id: string;
  label: string;
  name: string;
  phone: string;
  address: string;
  isDefault: boolean;
}

export interface OrderItemSummary {
  id?: string;
  slug?: string;
  name: string;
  variant?: string;
  qty: number;
  price: number;
}

export interface OrderRecord {
  code: string;
  date: string;
  status: string;
  subtotal?: number;
  voucherCode?: string;
  voucherDiscount?: number;
  shippingFee?: number;
  vatFee?: number;
  total: number;
  paymentMethod: string;
  shipping?: ShippingInfo;
  items: OrderItemSummary[];
}

export interface AppState {
  city: string;
  user: UserInfo | null;
  voucher: VoucherState;
  cart: CartItem[];
  shipping: ShippingInfo;
  paymentMethod: string;
  addresses: AddressItem[];
  orders: OrderRecord[];
  lastOrder?: OrderRecord;
}

export type ToastType = "info" | "success" | "warning";

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

export interface ProductItem {
  id: number;
  slug: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  originalPrice: number | null;
  discountPercent: number;
  badge: string | null;
  rating: number;
  reviewCount: number;
  stock: number;
  imageUrl: string | null;
  specs: string[];
  promoText: string | null;
  description: string | null;
  featured: boolean;
}

export interface ProductListParams {
  q?: string;
  category?: string;
  brand?: string;
  sort?: string;
  featured?: boolean;
}

export interface ProductUpsertPayload {
  name: string;
  slug?: string;
  brand: string;
  category: string;
  price: number;
  originalPrice?: number | null;
  badge?: string | null;
  stock?: number;
  imageUrl?: string | null;
  specs?: string[];
  promoText?: string | null;
  description?: string | null;
  featured?: boolean;
}

export interface AdminUserSummary {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
  role: string;
  tier: string;
  orderCount: number;
  totalSpent: number;
}

export interface CreateOrderPayload {
  code?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  shippingAddress?: string;
  paymentMethod?: string;
  subtotal?: number;
  voucherCode?: string;
  voucherDiscount?: number;
  shippingFee?: number;
  vatFee?: number;
  total?: number;
  items: OrderItemSummary[];
}

export interface OrderApiRecord {
  id: number;
  code: string;
  userId?: number | null;
  customerName: string;
  customerEmail?: string | null;
  customerPhone?: string | null;
  shippingAddress?: string | null;
  paymentMethod: string;
  status: string;
  date: string;
  subtotal: number;
  voucherCode?: string | null;
  voucherDiscount: number;
  shippingFee: number;
  vatFee: number;
  total: number;
  items: OrderItemSummary[];
}

export interface VoucherItem {
  id: number;
  code: string;
  discountAmount: number;
  conditionText: string;
  active: boolean;
  used: number;
}

export interface CreateVoucherPayload {
  code: string;
  discountAmount: number;
  conditionText: string;
}

export interface CreateAddressPayload {
  label: string;
  name: string;
  phone: string;
  address: string;
  isDefault: boolean;
}
