import { useCallback, useEffect, useMemo } from "react";
import type { Dispatch, RefObject, SetStateAction } from "react";

type FocusableElement = {
  focus: () => void;
};

type FocusableRef = RefObject<FocusableElement | null> | null | undefined;

type UseMobileDrawerLifecycleOptions = {
  isMobileNav: boolean;
  open: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  restoreFocusRef?: FocusableRef;
  firstInteractiveRef?: FocusableRef;
  closeDependencies?: unknown[];
};

function focusWithRaf(elementRef: FocusableRef): () => void {
  let firstFrame = 0;
  let secondFrame = 0;

  firstFrame = window.requestAnimationFrame(() => {
    secondFrame = window.requestAnimationFrame(() => {
      elementRef?.current?.focus();
    });
  });

  return () => {
    window.cancelAnimationFrame(firstFrame);
    window.cancelAnimationFrame(secondFrame);
  };
}

export function useMobileDrawerLifecycle({
  isMobileNav,
  open,
  setOpen,
  restoreFocusRef,
  firstInteractiveRef,
  closeDependencies = [],
}: UseMobileDrawerLifecycleOptions) {
  const closeDependenciesKey = useMemo(
    () => closeDependencies.map((item) => String(item ?? "")).join("::"),
    [closeDependencies]
  );

  useEffect(() => {
    setOpen(false);
  }, [closeDependenciesKey, setOpen]);

  useEffect(() => {
    if (!isMobileNav) setOpen(false);
  }, [isMobileNav, setOpen]);

  useEffect(() => {
    if (!isMobileNav) return undefined;

    if (open) {
      return focusWithRaf(firstInteractiveRef);
    }

    return focusWithRaf(restoreFocusRef);
  }, [isMobileNav, open, firstInteractiveRef, restoreFocusRef]);

  const openDrawer = useCallback(() => {
    if (!isMobileNav) return;
    setOpen(true);
  }, [isMobileNav, setOpen]);

  const closeDrawer = useCallback(() => {
    setOpen(false);
  }, [setOpen]);

  const toggleDrawer = useCallback(() => {
    if (!isMobileNav) return;
    setOpen((current) => !current);
  }, [isMobileNav, setOpen]);

  const drawerProps = useMemo(
    () => ({
      open,
      onOpen: openDrawer,
      onClose: closeDrawer,
      disableBackdropTransition: false,
      disableDiscovery: false,
      ModalProps: {
        keepMounted: true,
        hideBackdrop: true,
        disableScrollLock: true,
      },
    }),
    [closeDrawer, open, openDrawer]
  );

  return {
    drawerProps,
    openDrawer,
    closeDrawer,
    toggleDrawer,
  };
}
