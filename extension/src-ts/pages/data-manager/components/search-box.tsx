import { Input } from "animal-island-ui";
import { Icon } from "./icon";

export const SEARCH_INPUT_ID = "dm-search-input";

export function SearchBox(props: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
}) {
  return (
    <Input
      id={SEARCH_INPUT_ID}
      type="search"
      className="dm-search"
      shadow
      size="small"
      value={props.value}
      placeholder={props.placeholder || "搜索姓名、手机号、身份证…"}
      aria-label={props.label || "搜索数据"}
      prefix={<Icon name="search" class="dm-search-icon" />}
      suffix={props.value ? null : <kbd class="dm-kbd" aria-hidden="true">/</kbd>}
      allowClear
      clearAriaLabel="清空搜索"
      onClear={function () { props.onChange(""); }}
      onChange={function (event) { props.onChange(event.currentTarget.value); }}
      onKeyDown={function (event) {
        if (event.key === "Escape" && props.value) {
          event.stopPropagation();
          props.onChange("");
        }
      }}
    />
  );
}
