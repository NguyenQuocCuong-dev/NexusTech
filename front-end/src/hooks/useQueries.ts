import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addressApi, cartApi, orderApi, productApi, voucherApi } from "../services/api";
import type { CartItem, ProductListParams } from "../types";

export const queryKeys = {
  products: (params?: ProductListParams) => ["products", params ?? {}] as const,
  productsPaged: (params?: ProductListParams & { page?: number; size?: number }) =>
    ["products", "paged", params ?? {}] as const,
  productDetail: (idOrSlug: string) => ["products", "detail", idOrSlug] as const,
  vouchers: () => ["vouchers", "public"] as const,
  myOrders: () => ["orders", "mine"] as const,
  myAddresses: () => ["addresses", "mine"] as const,
  myCart: () => ["cart", "mine"] as const
};

export function useProductsQuery(params?: ProductListParams) {
  return useQuery({
    queryKey: queryKeys.products(params),
    queryFn: () => productApi.list(params)
  });
}

export function useProductsPagedQuery(params?: ProductListParams & { page?: number; size?: number }) {
  return useQuery({
    queryKey: queryKeys.productsPaged(params),
    queryFn: () => productApi.listPaged(params),
    placeholderData: (previousData) => previousData
  });
}

export function useProductDetailQuery(idOrSlug: string | undefined) {
  return useQuery({
    queryKey: queryKeys.productDetail(idOrSlug || ""),
    queryFn: () => productApi.detail(idOrSlug || ""),
    enabled: Boolean(idOrSlug)
  });
}

export function useVouchersQuery() {
  return useQuery({
    queryKey: queryKeys.vouchers(),
    queryFn: () => voucherApi.listPublic()
  });
}

export function useMyOrdersQuery(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.myOrders(),
    queryFn: () => orderApi.listMine(),
    enabled
  });
}

export function useMyAddressesQuery(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.myAddresses(),
    queryFn: () => addressApi.list(),
    enabled
  });
}

export function useUserCartQuery(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.myCart(),
    queryFn: () => cartApi.get(),
    enabled
  });
}

export function useSyncCartMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (items: CartItem[]) => cartApi.sync(items),
    onSuccess: (synced) => {
      queryClient.setQueryData(queryKeys.myCart(), synced);
    }
  });
}
