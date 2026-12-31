import type { CheckboxListProps, ChoiceOption, RadioListProps } from "./types";

function OptionText(props: { option: ChoiceOption }) {
  return (
    <>
      <span class="dm-site-option-name" title={props.option.title}>{props.option.label}</span>
      {props.option.meta ? <span class="dm-site-option-meta">{props.option.meta}</span> : null}
    </>
  );
}

export function CheckboxList<Value extends string>(props: CheckboxListProps<Value>) {
  return (
    <>
      {props.options.map(function (option) {
        const checked = props.selected.includes(option.value);
        const rowClass = props.compact
          ? "dm-check-row" + (option.disabled ? " is-locked" : "")
          : "dm-site-option" + (checked ? " is-checked" : "");
        return (
          <label key={option.value} class={rowClass}>
            <input
              type="checkbox"
              checked={checked}
              disabled={option.disabled}
              onChange={function () { props.onToggle(option.value); }}
            />
            {props.compact ? option.label : <OptionText option={option} />}
          </label>
        );
      })}
    </>
  );
}

export function RadioList<Value extends string>(props: RadioListProps<Value>) {
  return (
    <div class="dm-radio-list" role="radiogroup" aria-label={props.label}>
      {props.options.map(function (option) {
        const checked = props.value === option.value;
        return (
          <label key={option.value} class={"dm-site-option" + (checked ? " is-checked" : "")}>
            <input
              type="radio"
              name={props.name}
              value={option.value}
              checked={checked}
              disabled={option.disabled}
              onChange={function () { props.onChange(option.value); }}
            />
            <OptionText option={option} />
          </label>
        );
      })}
    </div>
  );
}
