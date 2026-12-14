"use client";

import { usePathname } from "next/navigation";
import { useEffect, type RefObject } from "react";

/**
 * Closes a modal <dialog> when the route changes or the component unmounts.
 *
 * Next.js keeps the previous page mounted but hidden after navigation. A dialog
 * opened with showModal() on that page stays in the top layer and makes the
 * whole new page inert (no button responds) until a full refresh. Hiding the
 * page runs effect cleanups, so closing here guarantees that can't happen.
 */
export function useCloseDialogOnLeave(ref: RefObject<HTMLDialogElement | null>) {
  const pathname = usePathname();
  useEffect(() => {
    const dialog = ref.current;
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, [pathname, ref]);
}
