import axios, { AxiosError, AxiosRequestConfig } from "axios";
import type {
  AddressItem,
  AdminUserSummary,
  ApiResponse,
  AuthResponse,
  CartItem,
  CreateAddressPayload,
  CreateOrderPayload,
  CreateVoucherPayload,
  LoginPayload,
  OrderApiRecord,
  PageResponse,
  ProductItem,
  ProductListParams,
  ProductUpsertPayload,
  RegisterPayload,
  UserInfo,
  VoucherItem
} from "../types";

const TOKEN_KEY = "nexus_access_token";
const BASE_URL_KEY = "nexus_api_base";
const DEFAULT_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status = 0, data: unknown = null) {
    super(message || "Yêu cầu API thất bại");
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export function getApiBaseUrl(): string {
  try {
    const custom = localStorage.getItem(BASE_URL_KEY);
    return (custom || DEFAULT_BASE_URL).replace(/\/+$/, "");
  } catch {
    return DEFAULT_BASE_URL.replace(/\/+$/, "");
  }
}

export function getAccessToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAccessToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function clearAccessToken(): void {
  setAccessToken(null);
}

export const httpClient = axios.create({
  baseURL: getApiBaseUrl(),
  withCredentials: true,
  withXSRFToken: true,
  xsrfCookieName: "XSRF-TOKEN",
  xsrfHeaderName: "X-XSRF-TOKEN",
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json"
  },
  timeout: 15000
});

let cachedCsrfToken: string | null = null;
let csrfPromise: Promise<string | null> | null = null;
let refreshPromise: Promise<string | null> | null = null;

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export async function ensureCsrfToken(forceRefresh = false): Promise<string | null> {
  if (!forceRefresh) {
    const fromCookie = readCookie("XSRF-TOKEN");
    if (fromCookie) {
      cachedCsrfToken = fromCookie;
      return fromCookie;
    }
    if (cachedCsrfToken) {
      return cachedCsrfToken;
    }
  }
  if (!csrfPromise) {
    csrfPromise = axios
      .get<ApiResponse<{ token: string }>>(`${getApiBaseUrl()}/api/v1/auth/csrf`, {
        withCredentials: true,
        timeout: 10000
      })
      .then((res) => {
        const token = res.data?.data?.token || readCookie("XSRF-TOKEN");
        cachedCsrfToken = token || null;
        return cachedCsrfToken;
      })
      .catch(() => null)
      .finally(() => {
        csrfPromise = null;
      });
  }
  return csrfPromise;
}

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const csrfToken = await ensureCsrfToken();
        const headers: Record<string, string> = { Accept: "application/json" };
        if (csrfToken) {
          headers["X-XSRF-TOKEN"] = csrfToken;
        }
        const res = await axios.post<ApiResponse<AuthResponse>>(
          `${getApiBaseUrl()}/api/v1/auth/refresh`,
          {},
          { withCredentials: true, headers, timeout: 10000 }
        );
        const newToken = res.data?.data?.accessToken;
        if (newToken) {
          setAccessToken(newToken);
          return newToken;
        }
        return null;
      } catch {
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

const MUTATING_METHODS = new Set(["post", "put", "patch", "delete"]);

httpClient.interceptors.request.use(async (config) => {
  config.baseURL = getApiBaseUrl();
  if (config.data instanceof FormData && config.headers) {
    delete (config.headers as Record<string, unknown>)["Content-Type"];
  }
  const skipAuth = (config.headers as Record<string, unknown>)?.["X-Skip-Auth"] === "true";
  if (skipAuth && config.headers) {
    delete (config.headers as Record<string, unknown>)["X-Skip-Auth"];
  } else {
    const token = getAccessToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  const method = (config.method || "get").toLowerCase();
  const url = config.url || "";
  const isCsrfExempt = url.includes("/api/v1/auth/login") || url.includes("/api/v1/auth/register");
  if (MUTATING_METHODS.has(method) && !isCsrfExempt && config.headers) {
    const csrfToken = readCookie("XSRF-TOKEN") || cachedCsrfToken || (await ensureCsrfToken());
    if (csrfToken) {
      config.headers["X-XSRF-TOKEN"] = csrfToken;
    }
  }

  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (!axios.isAxiosError(error) || !error.config || !error.response) {
      return Promise.reject(error);
    }

    const originalRequest = error.config as AxiosRequestConfig & { _retryAuth?: boolean; _retryCsrf?: boolean };
    const url = originalRequest.url || "";
    const status = error.response.status;

    // Tự động refresh access token 1 lần khi 401
    if (
      status === 401 &&
      !originalRequest._retryAuth &&
      !url.includes("/api/v1/auth/login") &&
      !url.includes("/api/v1/auth/register") &&
      !url.includes("/api/v1/auth/refresh") &&
      !url.includes("/api/v1/auth/logout")
    ) {
      originalRequest._retryAuth = true;
      const newToken = await refreshAccessToken();
      if (newToken) {
        originalRequest.headers = {
          ...(originalRequest.headers as Record<string, string>),
          Authorization: `Bearer ${newToken}`
        };
        return httpClient.request(originalRequest);
      }
    }

    // Tự động làm mới CSRF token 1 lần nếu bị 403 do thiếu/hết hạn CSRF
    if (status === 403 && !originalRequest._retryCsrf) {
      const msg = String((error.response.data as ApiResponse<unknown>)?.message || "");
      if (msg.toLowerCase().includes("csrf")) {
        originalRequest._retryCsrf = true;
        const freshCsrf = await ensureCsrfToken(true);
        if (freshCsrf) {
          originalRequest.headers = {
            ...(originalRequest.headers as Record<string, string>),
            "X-XSRF-TOKEN": freshCsrf
          };
          return httpClient.request(originalRequest);
        }
      }
    }

    return Promise.reject(error);
  }
);

function unwrapResponse<T>(payload: unknown, status = 200): T {
  if (
    payload &&
    typeof payload === "object" &&
    "success" in payload &&
    "data" in payload
  ) {
    const wrapped = payload as ApiResponse<T>;
    if (!wrapped.success) {
      throw new ApiError(wrapped.message || "Thao tác không thành công", status, wrapped);
    }
    return wrapped.data;
  }
  return payload as T;
}

function handleAxiosError(error: unknown): never {
  if (error instanceof ApiError) throw error;
  if (axios.isAxiosError(error)) {
    const axErr = error as AxiosError<ApiResponse<unknown> | string>;
    if (!axErr.response) {
      throw new ApiError(
        "Không thể kết nối tới máy chủ Back-end. Hãy kiểm tra Spring Boot đã chạy chưa.",
        0,
        axErr
      );
    }
    const { status, data } = axErr.response;
    if (status === 401) {
      window.dispatchEvent(new CustomEvent("nexus:unauthorized"));
    }
    const message =
      (data && typeof data === "object" && "message" in data && data.message) ||
      (typeof data === "string" && data) ||
      `HTTP ${status}`;
    throw new ApiError(String(message), status, data);
  }
  throw new ApiError("Đã xảy ra lỗi không xác định", 0, error);
}

export async function apiRequest<T>(
  config: Omit<AxiosRequestConfig, "headers"> & {
    headers?: Record<string, string>;
    withAuth?: boolean;
  }
): Promise<T> {
  const { withAuth = true, headers = {}, ...rest } = config;
  const finalHeaders: Record<string, string> = { ...headers };
  if (!withAuth) {
    finalHeaders["X-Skip-Auth"] = "true";
  }
  try {
    const res = await httpClient.request({ ...rest, headers: finalHeaders });
    return unwrapResponse<T>(res.data, res.status);
  } catch (err) {
    handleAxiosError(err);
  }
}

export const authApi = {
  login(payload: LoginPayload): Promise<AuthResponse> {
    return apiRequest<AuthResponse>({
      method: "POST",
      url: "/api/v1/auth/login",
      data: payload,
      withAuth: false
    });
  },
  register(payload: RegisterPayload): Promise<AuthResponse> {
    return apiRequest<AuthResponse>({
      method: "POST",
      url: "/api/v1/auth/register",
      data: payload,
      withAuth: false
    });
  },
  me(): Promise<UserInfo> {
    return apiRequest<UserInfo>({
      method: "GET",
      url: "/api/v1/auth/me"
    });
  },
  updateProfile(payload: { fullName?: string; phone?: string; email?: string }): Promise<UserInfo> {
    return apiRequest<UserInfo>({
      method: "PATCH",
      url: "/api/v1/auth/profile",
      data: payload
    });
  },
  changePassword(payload: { currentPassword: string; newPassword: string }): Promise<void> {
    return apiRequest<void>({
      method: "PATCH",
      url: "/api/v1/auth/password",
      data: payload
    });
  },
  refresh(): Promise<AuthResponse> {
    return apiRequest<AuthResponse>({
      method: "POST",
      url: "/api/v1/auth/refresh",
      withAuth: false
    });
  },
  logout(): Promise<void> {
    return apiRequest<void>({
      method: "POST",
      url: "/api/v1/auth/logout"
    });
  },
  csrf(): Promise<{ token: string; headerName: string; parameterName: string }> {
    return apiRequest<{ token: string; headerName: string; parameterName: string }>({
      method: "GET",
      url: "/api/v1/auth/csrf",
      withAuth: false
    });
  },
  health(): Promise<unknown> {
    return apiRequest<unknown>({
      method: "GET",
      url: "/api/v1/health",
      withAuth: false
    });
  }
};

export const productApi = {
  list(params?: ProductListParams): Promise<ProductItem[]> {
    const cleanParams: Record<string, string | boolean> = {};
    if (params?.q) cleanParams.q = params.q;
    if (params?.category) cleanParams.category = params.category;
    if (params?.brand) cleanParams.brand = params.brand;
    if (params?.sort) cleanParams.sort = params.sort;
    if (typeof params?.featured === "boolean") cleanParams.featured = params.featured;

    return apiRequest<ProductItem[]>({
      method: "GET",
      url: "/api/v1/products",
      params: cleanParams,
      withAuth: false
    });
  },
  listPaged(params?: ProductListParams & { page?: number; size?: number }): Promise<PageResponse<ProductItem>> {
    const cleanParams: Record<string, string | number | boolean> = {
      page: params?.page ?? 0,
      size: params?.size ?? 12
    };
    if (params?.q) cleanParams.q = params.q;
    if (params?.category) cleanParams.category = params.category;
    if (params?.brand) cleanParams.brand = params.brand;
    if (params?.sort) cleanParams.sort = params.sort;
    if (typeof params?.featured === "boolean") cleanParams.featured = params.featured;

    return apiRequest<PageResponse<ProductItem>>({
      method: "GET",
      url: "/api/v1/products/paged",
      params: cleanParams,
      withAuth: false
    });
  },
  detail(idOrSlug: string | number): Promise<ProductItem> {
    return apiRequest<ProductItem>({
      method: "GET",
      url: `/api/v1/products/${encodeURIComponent(String(idOrSlug))}`,
      withAuth: false
    });
  },
  create(payload: ProductUpsertPayload): Promise<ProductItem> {
    return apiRequest<ProductItem>({
      method: "POST",
      url: "/api/v1/admin/products",
      data: payload
    });
  },
  update(id: string | number, payload: ProductUpsertPayload): Promise<ProductItem> {
    return apiRequest<ProductItem>({
      method: "PUT",
      url: `/api/v1/admin/products/${encodeURIComponent(String(id))}`,
      data: payload
    });
  },
  remove(id: string | number): Promise<void> {
    return apiRequest<void>({
      method: "DELETE",
      url: `/api/v1/admin/products/${encodeURIComponent(String(id))}`
    });
  },
  uploadImage(file: File): Promise<{ url: string }> {
    const formData = new FormData();
    formData.append("file", file);
    return apiRequest<{ url: string }>({
      method: "POST",
      url: "/api/v1/admin/uploads",
      data: formData,
      withAuth: true
    });
  }
};

export const adminApi = {
  listUsers(): Promise<AdminUserSummary[]> {
    return apiRequest<AdminUserSummary[]>({
      method: "GET",
      url: "/api/v1/admin/users"
    });
  }
};

export const orderApi = {
  create(payload: CreateOrderPayload): Promise<OrderApiRecord> {
    return apiRequest<OrderApiRecord>({
      method: "POST",
      url: "/api/v1/orders",
      data: payload
    });
  },
  listMine(): Promise<OrderApiRecord[]> {
    return apiRequest<OrderApiRecord[]>({
      method: "GET",
      url: "/api/v1/orders"
    });
  },
  cancel(code: string): Promise<OrderApiRecord> {
    return apiRequest<OrderApiRecord>({
      method: "PATCH",
      url: `/api/v1/orders/${encodeURIComponent(code)}/cancel`
    });
  },
  listAllAdmin(): Promise<OrderApiRecord[]> {
    return apiRequest<OrderApiRecord[]>({
      method: "GET",
      url: "/api/v1/admin/orders"
    });
  },
  updateStatusAdmin(code: string, status: string): Promise<OrderApiRecord> {
    return apiRequest<OrderApiRecord>({
      method: "PATCH",
      url: `/api/v1/admin/orders/${encodeURIComponent(code)}/status`,
      data: { status }
    });
  }
};

export const voucherApi = {
  listPublic(): Promise<VoucherItem[]> {
    return apiRequest<VoucherItem[]>({
      method: "GET",
      url: "/api/v1/vouchers",
      withAuth: false
    });
  },
  listAdmin(): Promise<VoucherItem[]> {
    return apiRequest<VoucherItem[]>({
      method: "GET",
      url: "/api/v1/admin/vouchers"
    });
  },
  createAdmin(payload: CreateVoucherPayload): Promise<VoucherItem> {
    return apiRequest<VoucherItem>({
      method: "POST",
      url: "/api/v1/admin/vouchers",
      data: payload
    });
  },
  toggleAdmin(id: string | number): Promise<VoucherItem> {
    return apiRequest<VoucherItem>({
      method: "PATCH",
      url: `/api/v1/admin/vouchers/${encodeURIComponent(String(id))}/toggle`
    });
  },
  removeAdmin(id: string | number): Promise<void> {
    return apiRequest<void>({
      method: "DELETE",
      url: `/api/v1/admin/vouchers/${encodeURIComponent(String(id))}`
    });
  }
};

export const addressApi = {
  list(): Promise<AddressItem[]> {
    return apiRequest<AddressItem[]>({
      method: "GET",
      url: "/api/v1/addresses"
    });
  },
  create(payload: CreateAddressPayload): Promise<AddressItem> {
    return apiRequest<AddressItem>({
      method: "POST",
      url: "/api/v1/addresses",
      data: payload
    });
  },
  setDefault(id: string | number): Promise<AddressItem> {
    return apiRequest<AddressItem>({
      method: "PATCH",
      url: `/api/v1/addresses/${encodeURIComponent(String(id))}/default`
    });
  },
  remove(id: string | number): Promise<void> {
    return apiRequest<void>({
      method: "DELETE",
      url: `/api/v1/addresses/${encodeURIComponent(String(id))}`
    });
  }
};

export const cartApi = {
  get(): Promise<CartItem[]> {
    return apiRequest<CartItem[]>({
      method: "GET",
      url: "/api/v1/cart"
    });
  },
  sync(items: CartItem[]): Promise<CartItem[]> {
    return apiRequest<CartItem[]>({
      method: "PUT",
      url: "/api/v1/cart",
      data: { items }
    });
  },
  clear(): Promise<void> {
    return apiRequest<void>({
      method: "DELETE",
      url: "/api/v1/cart"
    });
  }
};
