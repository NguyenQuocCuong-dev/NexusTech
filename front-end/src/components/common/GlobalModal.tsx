import React, { useEffect } from "react";
import { useApp } from "../../context/AppContext";

export const GlobalModal: React.FC = () => {
  const { modal, closeModal } = useApp();

  useEffect(() => {
    if (!modal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modal, closeModal]);

  if (!modal) return null;

  return (
    <div
      className="modal fade show d-block"
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      style={{ backgroundColor: "rgba(19, 27, 46, 0.52)", zIndex: 1060 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content border-0 rounded-4 shadow-lg">
          <div className="modal-header border-bottom border-surface px-4 pt-4 pb-3">
            <h5 className="modal-title nx-title-lg fw-bold text-on-surface">{modal.title}</h5>
            <button
              type="button"
              className="btn-close"
              aria-label="Đóng"
              onClick={closeModal}
            />
          </div>
          <div className="modal-body px-4 py-3">{modal.content}</div>
        </div>
      </div>
    </div>
  );
};
