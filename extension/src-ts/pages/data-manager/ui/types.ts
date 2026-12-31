import type { ComponentChildren } from "preact";

// ui/ 层对页面的约定：只描述用途，不暴露标签结构或具体组件库的概念。
// 换界面时只重写同目录下的组件实现，本文件和页面代码保持不变。

export type IconName =
  | "alert"
  | "close"
  | "columns"
  | "copy"
  | "download"
  | "drag"
  | "edit"
  | "globe"
  | "history"
  | "more"
  | "plus"
  | "random"
  | "search"
  | "share"
  | "star"
  | "system"
  | "trash"
  | "upload";

export type IconProps = { name: IconName; class?: string };

export type ButtonProps = {
  /** primary 主操作；secondary 次要操作（默认）；ghost 弱化的工具操作；link 行内文字操作 */
  variant?: "primary" | "secondary" | "ghost" | "link";
  /** 与 primary 搭配，表示不可撤销的操作 */
  danger?: boolean;
  small?: boolean;
  icon?: IconName;
  type?: "button" | "submit";
  /** type 为 submit 且按钮在表单外时，指向表单 id */
  form?: string;
  title?: string;
  disabled?: boolean;
  /** 所在弹窗打开时默认聚焦 */
  autoFocus?: boolean;
  onClick?: () => void;
  children: ComponentChildren;
};

export type IconButtonProps = {
  icon: IconName;
  label: string;
  onClick: () => void;
  tone?: "accent" | "danger";
  disabled?: boolean;
};

export type TextInputProps = {
  value: string;
  onChange: (value: string) => void;
  id?: string;
  /** 没有可见 label 时的无障碍名称 */
  label?: string;
  placeholder?: string;
  maxLength?: number;
  inputMode?: "numeric" | "text";
  /** 仅提示格式问题，不阻止提交 */
  warning?: boolean;
  /** 说明文字的元素 id */
  describedBy?: string;
  onEnter?: () => void;
  /** 输入框内右侧的操作 */
  action?: { icon: IconName; label: string; onClick: () => void };
};

export type TextAreaProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  rows?: number;
};

export type SearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder: string;
  /** 页面通过该 id 聚焦输入框 */
  id?: string;
  /** 撑满容器宽度 */
  block?: boolean;
  /** 页面级搜索框：为空时显示该快捷键，有内容时可一键或按 Escape 清空 */
  hotkey?: string;
};

export type ChoiceOption<Value extends string = string> = {
  value: Value;
  label: string;
  /** 选项右侧的补充说明 */
  meta?: string;
  title?: string;
  disabled?: boolean;
};

export type CheckboxListProps<Value extends string = string> = {
  options: ChoiceOption<Value>[];
  selected: readonly Value[];
  onToggle: (value: Value) => void;
  /** 浮层里的紧凑列表 */
  compact?: boolean;
};

export type RadioListProps<Value extends string = string> = {
  label: string;
  name: string;
  options: ChoiceOption<Value>[];
  value: Value;
  onChange: (value: Value) => void;
};

export type DialogProps = {
  title: string;
  description?: string;
  wide?: boolean;
  onClose: () => void;
  footer?: ComponentChildren;
  children?: ComponentChildren;
};

export type PopoverProps = {
  label: string;
  trigger: ComponentChildren;
  /** 触发器只有图标，外观与 IconButton 一致 */
  iconOnly?: boolean;
  children: (close: () => void) => ComponentChildren;
};

export type MenuItem = { icon: IconName; label: string; danger?: boolean; onSelect: () => void };
export type MoreMenuProps = { label: string; items: MenuItem[] };

export type BadgeProps = { children: ComponentChildren };
export type StatusTagProps = { tone: "success" | "neutral"; children: ComponentChildren };

export type EmptyStateProps = { icon: IconName; title: string; description: string; children?: ComponentChildren };

export type AppShellProps = { children: ComponentChildren };
export type BrandProps = { title: string; site?: string };

export type ToastTone = "info" | "success" | "warning" | "danger";
export type ShowToast = (message: string, tone?: ToastTone) => void;
/** toastNode 由页面渲染；自带挂载点的实现返回 null */
export type ToastController = { showToast: ShowToast; toastNode: ComponentChildren };
