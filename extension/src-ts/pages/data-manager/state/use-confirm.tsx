import { useCallback, useState } from "preact/hooks";
import { Button } from "animal-island-ui";
import { Dialog } from "../components/dialog";

export type ConfirmOptions = {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
};

type PendingConfirm = ConfirmOptions & { resolve: (confirmed: boolean) => void };

export function useConfirm() {
  const [pending, setPending] = useState<PendingConfirm | null>(null);

  const confirm = useCallback(function (options: ConfirmOptions): Promise<boolean> {
    return new Promise(function (resolve) {
      setPending({ ...options, resolve });
    });
  }, []);

  function settle(confirmed: boolean): void {
    if (!pending) return;
    pending.resolve(confirmed);
    setPending(null);
  }

  const confirmDialog = pending ? (
    <Dialog
      title={pending.title}
      description={pending.description}
      onClose={function () { settle(false); }}
      footer={
        <>
          <Button onClick={function () { settle(false); }}>
            {pending.cancelLabel || "取消"}
          </Button>
          <Button type="primary" danger={pending.danger} onClick={function () { settle(true); }}>
            {pending.confirmLabel || "确定"}
          </Button>
        </>
      }
    />
  ) : null;

  return { confirm, confirmDialog };
}
