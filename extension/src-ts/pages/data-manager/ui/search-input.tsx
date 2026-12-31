import { Input } from "animal-island-ui";
import { Icon } from "./icon";
import type { SearchInputProps } from "./types";

export function SearchInput(props: SearchInputProps) {
  return (
    <Input
      id={props.id}
      type="search"
      className={"dm-search" + (props.block ? " is-block" : "")}
      shadow
      size="small"
      value={props.value}
      placeholder={props.placeholder}
      aria-label={props.label}
      prefix={<Icon name="search" class="dm-search-icon" />}
      suffix={props.hotkey && !props.value ? <kbd class="dm-kbd" aria-hidden="true">{props.hotkey}</kbd> : null}
      allowClear
      clearAriaLabel={props.hotkey ? "清空搜索" : "清空筛选"}
      onClear={function () { props.onChange(""); }}
      onChange={function (event) { props.onChange(event.currentTarget.value); }}
      onKeyDown={function (event) {
        if (event.key !== "Escape" || !props.hotkey || !props.value) return;
        event.stopPropagation();
        props.onChange("");
      }}
    />
  );
}
