import { Icon } from "./icon";
import type { SearchInputProps } from "./types";

export function SearchInput(props: SearchInputProps) {
  function renderTrailing() {
    if (!props.hotkey) return null;
    if (!props.value) return <kbd class="dm-kbd" aria-hidden="true">{props.hotkey}</kbd>;
    return (
      <button
        type="button"
        class="dm-search-clear"
        aria-label="清空搜索"
        onClick={function () { props.onChange(""); }}
      >
        <Icon name="close" />
      </button>
    );
  }

  return (
    <label class={"dm-search" + (props.block ? " is-block" : "")}>
      <Icon name="search" class="dm-search-icon" />
      <input
        id={props.id}
        type="search"
        class="dm-search-input"
        value={props.value}
        placeholder={props.placeholder}
        aria-label={props.label}
        onInput={function (event) { props.onChange(event.currentTarget.value); }}
        onKeyDown={function (event) {
          if (event.key !== "Escape" || !props.hotkey || !props.value) return;
          event.stopPropagation();
          props.onChange("");
        }}
      />
      {renderTrailing()}
    </label>
  );
}
