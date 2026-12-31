import { Icon } from "./icon";
import { Popover } from "./popover";
import type { MoreMenuProps } from "./types";

export function MoreMenu(props: MoreMenuProps) {
  return (
    <Popover label={props.label} iconOnly trigger={<Icon name="more" />}>
      {function (close) {
        return (
          <div class="dm-menu" role="menu">
            {props.items.map(function (item) {
              return (
                <button
                  key={item.label}
                  type="button"
                  role="menuitem"
                  class={"dm-menu-item" + (item.danger ? " is-danger" : "")}
                  onClick={function () {
                    close();
                    item.onSelect();
                  }}
                >
                  <Icon name={item.icon} />
                  {item.label}
                </button>
              );
            })}
          </div>
        );
      }}
    </Popover>
  );
}
