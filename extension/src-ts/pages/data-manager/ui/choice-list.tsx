import { Checkbox, Radio } from "animal-island-ui";
import type { CheckboxListProps, ChoiceOption, RadioListProps } from "./types";

function renderOptionLabel(option: ChoiceOption) {
  return (
    <span class="dm-site-option" title={option.title}>
      <span class="dm-site-option-name">{option.label}</span>
      {option.meta ? <span class="dm-site-option-meta">{option.meta}</span> : null}
    </span>
  );
}

export function CheckboxList<Value extends string>(props: CheckboxListProps<Value>) {
  return (
    <Checkbox
      className="dm-check-list"
      direction="vertical"
      size={props.compact ? "small" : "middle"}
      value={props.selected.slice()}
      options={props.options.map(function (option) {
        return {
          value: option.value,
          label: props.compact ? option.label : renderOptionLabel(option),
          disabled: option.disabled
        };
      })}
      onChange={function (values) {
        // 库回传整组选中值，换算成被切换的那一项
        const toggled = props.options.find(function (option) {
          return values.includes(option.value) !== props.selected.includes(option.value);
        });
        if (toggled) props.onToggle(toggled.value);
      }}
    />
  );
}

export function RadioList<Value extends string>(props: RadioListProps<Value>) {
  return (
    <div class="dm-radio-list" role="group" aria-label={props.label}>
      <Radio
        direction="vertical"
        value={props.value}
        options={props.options.map(function (option) {
          return { value: option.value, label: renderOptionLabel(option), disabled: option.disabled };
        })}
        onChange={function (value) {
          const selected = props.options.find(function (option) { return option.value === value; });
          if (selected) props.onChange(selected.value);
        }}
      />
    </div>
  );
}
