import type { ComponentChildren } from "preact";
import { Modal } from "animal-island-ui";

// 由调用方按需挂载；Modal 负责遮罩、焦点循环与 Escape 关闭。
export function Dialog(props: {
  title: string;
  description?: string;
  wide?: boolean;
  onClose: () => void;
  footer?: ComponentChildren;
  children?: ComponentChildren;
}) {
  return (
    <Modal
      open
      title={props.title}
      width={props.wide ? 640 : 480}
      typewriter={false}
      className="dm-dialog"
      onClose={props.onClose}
      footer={props.footer ? <div class="dm-dialog-foot">{props.footer}</div> : null}
    >
      {props.description ? <p class="dm-dialog-desc">{props.description}</p> : null}
      {props.children ? <div class="dm-dialog-body">{props.children}</div> : null}
    </Modal>
  );
}
