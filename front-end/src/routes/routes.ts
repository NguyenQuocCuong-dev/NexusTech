export const ROUTES = {
  HOME: "/",
  PRODUCTS: "/products",
  PRODUCT_DETAIL: "/product-detail",
  LOGIN: "/login",
  CART: "/cart",
  CHECKOUT_SHIPPING: "/checkout/shipping",
  CHECKOUT_PAYMENT: "/checkout/payment",
  ORDER_SUCCESS: "/order-success",
  ACCOUNT: "/account",
  ORDER_TRACKING: "/account/orders",
  ORDER_HISTORY: "/account/history",
  ADDRESS_BOOK: "/account/addresses",
  ADMIN: "/admin"
} as const;

const PATH_KEY_MAP: Record<string, string> = {
  "trang-chu": ROUTES.HOME,
  home: ROUTES.HOME,
  "danh-muc-san-pham": ROUTES.PRODUCTS,
  "san-pham": ROUTES.PRODUCTS,
  "dien-thoai": `${ROUTES.PRODUCTS}?cat=dien-thoai`,
  laptop: `${ROUTES.PRODUCTS}?cat=laptop`,
  "phu-kien": `${ROUTES.PRODUCTS}?cat=phu-kien`,
  smartwatch: `${ROUTES.PRODUCTS}?cat=smartwatch`,
  "dong-ho": `${ROUTES.PRODUCTS}?cat=dong-ho`,
  tablet: `${ROUTES.PRODUCTS}?cat=tablet`,
  "man-hinh": `${ROUTES.PRODUCTS}?cat=man-hinh`,
  "thu-cu-doi-moi": `${ROUTES.PRODUCTS}?cat=thu-cu`,
  "khuyen-mai": `${ROUTES.PRODUCTS}?cat=khuyen-mai`,
  "dich-vu": `${ROUTES.PRODUCTS}?cat=dich-vu`,
  "chi-tiet-san-pham": ROUTES.PRODUCT_DETAIL,
  "dang-nhap": ROUTES.LOGIN,
  login: ROUTES.LOGIN,
  "gio-hang": ROUTES.CART,
  cart: ROUTES.CART,
  "dia-chi-giao-hang": ROUTES.CHECKOUT_SHIPPING,
  "thanh-toan": ROUTES.CHECKOUT_SHIPPING,
  "thanh-toan-bao-mat": ROUTES.CHECKOUT_PAYMENT,
  "xac-nhan-dat-hang": ROUTES.ORDER_SUCCESS,
  "tai-khoan": ROUTES.ACCOUNT,
  "tong-quan-tai-khoan": ROUTES.ACCOUNT,
  "tra-cuu-don-hang": ROUTES.ORDER_TRACKING,
  "lich-su-mua-hang": ROUTES.ORDER_HISTORY,
  "so-dia-chi": ROUTES.ADDRESS_BOOK,
  admin: ROUTES.ADMIN,
  "quan-tri": ROUTES.ADMIN
};

export function resolveRoutePath(key?: string | null): string {
  if (!key) return ROUTES.HOME;
  if (key.startsWith("/")) return key;
  return PATH_KEY_MAP[key] || ROUTES.HOME;
}
