import { Input } from "animal-island-ui";
import { Icon } from "./icon";
import type { TextAreaProps, TextInputProps } from "./types";

export function TextInput(props: TextInputProps) {
  const action = props.action;
  return (
    <Input
      className="dm-field-input"
      shadow
      id={props.id}
      type="text"
      inputMode={props.inputMode}
      maxLength={props.maxLength}
      value={props.value}
      placeholder={props.placeholder}
      status={props.warning ? "warning" : undefined}
      aria-label={props.label}
      aria-describedby={props.describedBy}
      onChange={function (event) { props.onChange(event.currentTarget.value); }}
      onKeyDown={function (event) {
        if (event.key !== "Enter" || !props.onEnter) return;
        event.preventDefault();
        props.onEnter();
      }}
      suffix={action ? (
        <button
          type="button"
          class="dm-input-addon"
          aria-label={action.label}
          title={action.label}
          onClick={function () { action.onClick(); }}
        >
          <Icon name={action.icon} />
        </button>
      ) : null}
    />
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
