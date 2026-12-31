import { useCallback, useEffect, useRef, useState } from "preact/hooks";
import type { ShowToast, ToastController, ToastTone } from "./types";

type ToastState = { id: number; message: string; tone: ToastTone } | null;

const TOAST_DURATION_MS = 2400;

export function useToast(): ToastController {
  const [toast, setToast] = useState<ToastState>(null);
  const timerRef = useRef<number | null>(null);

  const showToast = useCallback<ShowToast>(function (message, tone = "info") {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setToast({ id: Date.now(), message, tone });
    timerRef.current = window.setTimeout(function () {
      setToast(null);
      timerRef.current = null;
    }, TOAST_DURATION_MS);
  }, []);

  useEffect(function () {
    return function () {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const toastNode = toast ? (
    <div class="dm-toast" role="status" data-tone={toast.tone} key={toast.id}>{toast.message}</div>
  ) : null;

  return { showToast, toastNode };
}
