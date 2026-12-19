import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { resolveRoutePath } from "../../routes/routes";
import { AccountSidebar } from "../layout/AccountSidebar";

interface TemplateMountProps {
  html: string;
  accountSidebarKey?: string;
  onMount?: (root: HTMLElement) => void | (() => void);
}

export const TemplateMount: React.FC<TemplateMountProps> = ({
  html,
  accountSidebarKey,
  onMount
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();
  const [sidebarSlot, setSidebarSlot] = useState<HTMLElement | null>(null);
  const onMountRef = useRef(onMount);
  onMountRef.current = onMount;

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    root.innerHTML = html;

    // Wire [data-path] elements to React Router SPA navigation
    const cleanups: Array<() => void> = [];
    root.querySelectorAll<HTMLElement>("[data-path]").forEach((el) => {
      const pathKey = el.getAttribute("data-path");
      if (!pathKey) return;
      const target = resolveRoutePath(pathKey);
      if (el.tagName === "A") {
        el.setAttribute("href", target);
      } else {
        el.style.cursor = "pointer";
      }
      const handler = (e: Event) => {
        e.preventDefault();
        navigate(target);
      };
      el.addEventListener("click", handler);
      cleanups.push(() => el.removeEventListener("click", handler));
    });

    if (accountSidebarKey) {
      const slot = root.querySelector<HTMLElement>("#account-sidebar");
      setSidebarSlot(slot);
    } else {
      setSidebarSlot(null);
    }

    const userCleanup = onMountRef.current?.(root);
    if (typeof userCleanup === "function") {
      cleanups.push(userCleanup);
    }

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, [html, accountSidebarKey, navigate]);

  return (
    <>
      <div ref={containerRef} />
      {accountSidebarKey && sidebarSlot
        ? createPortal(<AccountSidebar activeKey={accountSidebarKey} />, sidebarSlot)
        : null}
    </>
  );
};
