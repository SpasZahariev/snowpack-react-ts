import { useEffect, useRef, ReactNode } from 'react';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
}

/** Bottom sheet on a native modal dialog, which handles Escape, focus trapping and focus restore. */
export function Drawer({ open, onClose, label, children }: DrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = '';
    };
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={label}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-x-0 top-auto bottom-0 m-0 w-full max-w-none rounded-t-xl border-0 border-t border-pink/15 bg-mantle p-0 text-text shadow-[0_-8px_32px_rgba(0,0,0,0.45)] backdrop:bg-black/60 motion-safe:open:animate-slide-up"
    >
      {children}
    </dialog>
  );
}
