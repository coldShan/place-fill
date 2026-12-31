import { useEffect } from "preact/hooks";
import { Modal } from "animal-island-ui";
import type { DialogProps } from "./types";

// 由调用方按需挂载；Modal 负责遮罩、焦点循环、Escape 关闭和还原焦点。
export function Dialog(props: DialogProps) {
  useEffect(function () {
    // Modal 挂载后用 setTimeout 聚焦第一个控件；排在它之后，把焦点移到指定的默认按钮
    const timer = window.setTimeout(function () {
      document.querySelector<HTMLElement>('[role="dialog"] [data-autofocus]')?.focus();
    }, 0);
    return function () {
      window.clearTimeout(timer);
    };
  }, []);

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
