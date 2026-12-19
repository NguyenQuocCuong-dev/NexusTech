import React from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { GlobalModal } from "./components/common/GlobalModal";
import { ToastContainer } from "./components/common/ToastContainer";
import { AppProvider } from "./context/AppContext";
import { queryClient } from "./lib/queryClient";
import {
  AccountPage,
  AddressBookPage,
  OrderHistoryPage,
  OrderTrackingPage
} from "./pages/AccountPages";
import { AdminPage } from "./pages/AdminPage";
import { CartPage } from "./pages/CartPage";
import { CheckoutPaymentPage } from "./pages/CheckoutPaymentPage";
import { CheckoutShippingPage } from "./pages/CheckoutShippingPage";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { OrderSuccessPage } from "./pages/OrderSuccessPage";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { ProductsPage } from "./pages/ProductsPage";
import { ROUTES } from "./routes/routes";

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            <Route path={ROUTES.HOME} element={<HomePage />} />
            <Route path={ROUTES.PRODUCTS} element={<ProductsPage />} />
            <Route path={ROUTES.PRODUCT_DETAIL} element={<ProductDetailPage />} />
            <Route path={ROUTES.LOGIN} element={<LoginPage />} />
            <Route path={ROUTES.CART} element={<CartPage />} />
            <Route path={ROUTES.CHECKOUT_SHIPPING} element={<CheckoutShippingPage />} />
            <Route path={ROUTES.CHECKOUT_PAYMENT} element={<CheckoutPaymentPage />} />
            <Route path={ROUTES.ORDER_SUCCESS} element={<OrderSuccessPage />} />
            <Route path={ROUTES.ACCOUNT} element={<AccountPage />} />
            <Route path={ROUTES.ORDER_TRACKING} element={<OrderTrackingPage />} />
            <Route path={ROUTES.ORDER_HISTORY} element={<OrderHistoryPage />} />
            <Route path={ROUTES.ADDRESS_BOOK} element={<AddressBookPage />} />
            <Route path={ROUTES.ADMIN} element={<AdminPage />} />
            <Route path="*" element={<Navigate to={ROUTES.HOME} replace />} />
          </Routes>
          <GlobalModal />
          <ToastContainer />
        </BrowserRouter>
      </AppProvider>
    </QueryClientProvider>
  );
};

export default App;
