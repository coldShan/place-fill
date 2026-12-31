import { Icon } from "./icon";
import type { TextAreaProps, TextInputProps } from "./types";

export function TextInput(props: TextInputProps) {
  const input = (
    <input
      id={props.id}
      class={"dm-input" + (props.warning ? " is-warning" : "")}
      type="text"
      inputMode={props.inputMode}
      maxLength={props.maxLength}
      value={props.value}
      placeholder={props.placeholder}
      aria-label={props.label}
      aria-describedby={props.describedBy}
      onInput={function (event) { props.onChange(event.currentTarget.value); }}
      onKeyDown={function (event) {
        if (event.key !== "Enter" || !props.onEnter) return;
        event.preventDefault();
        props.onEnter();
      }}
    />
  );
  if (!props.action) return input;
  const action = props.action;
  return (
    <div class="dm-input-group">
      {input}
      <button
        type="button"
        class="dm-input-addon"
        aria-label={action.label}
        title={action.label}
        onClick={function () { action.onClick(); }}
      >
        <Icon name={action.icon} />
      </button>
    </div>
  );
}

export function TextArea(props: TextAreaProps) {
  return (
    <textarea
      class="dm-input dm-textarea"
      rows={props.rows}
      maxLength={props.maxLength}
      value={props.value}
      placeholder={props.placeholder}
      onInput={function (event) { props.onChange(event.currentTarget.value); }}
    />
  );
}
