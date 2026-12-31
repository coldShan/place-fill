import { useCallback } from "preact/hooks";
import { Notification, type NotificationType } from "animal-island-ui";
import type { ShowToast, ToastController, ToastTone } from "./types";

const TOAST_DURATION_SECONDS = 2.4;
// 固定 key：新提示替换旧提示，同一时间只显示一条
const TOAST_KEY = "dm-toast";

const NOTIFICATION_TYPES: Record<ToastTone, NotificationType> = {
  info: "info",
  success: "success",
  warning: "warning",
  danger: "error"
};

export function useToast(): ToastController {
  const showToast = useCallback<ShowToast>(function (message, tone = "info") {
    Notification.open({
      key: TOAST_KEY,
      message,
      type: NOTIFICATION_TYPES[tone],
      duration: TOAST_DURATION_SECONDS,
      position: "top"
    });
  }, []);

  // Notification 自带挂载点，页面不需要渲染节点
  return { showToast, toastNode: null };
}
