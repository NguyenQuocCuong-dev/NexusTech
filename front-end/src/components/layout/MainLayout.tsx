import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { SiteHeader, type HeaderVariant } from "./SiteHeader";
import { SiteFooter, type FooterVariant } from "./SiteFooter";

interface MainLayoutProps {
  title?: string;
  headerVariant?: HeaderVariant;
  footerVariant?: FooterVariant;
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  title,
  headerVariant = "default",
  footerVariant = "default",
  children
}) => {
  const { pathname, search } = useLocation();

  useEffect(() => {
    if (title) document.title = title;
  }, [title]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, search]);

  return (
    <>
      <SiteHeader variant={headerVariant} />
      {children}
      <SiteFooter variant={footerVariant} />
    </>
  );
};
