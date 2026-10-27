import { Button, Checkbox } from "animal-island-ui";
import { getFieldLabel, type ProfileFieldKey } from "../page-model";
import { toggleColumn } from "../lib/columns";
import { DISPLAY_FIELD_ORDER } from "../lib/field-groups";
import { Icon } from "./icon";
import { Popover } from "./popover";

export function ColumnPicker(props: {
  columns: ProfileFieldKey[];
  defaultColumns: ProfileFieldKey[];
  onChange: (columns: ProfileFieldKey[]) => void;
}) {
  const options = DISPLAY_FIELD_ORDER.map(function (fieldKey) {
    const checked = props.columns.includes(fieldKey);
    // 至少保留一列：只剩一列时锁定它
    return { label: getFieldLabel(fieldKey), value: fieldKey, disabled: checked && props.columns.length === 1 };
  });
  return (
    <Popover
      label="选择显示的列"
      trigger={
        <>
          <Icon name="columns" />
          列
        </>
      }
    >
      {function () {
        return (
          <div class="dm-column-picker">
            <div class="dm-popover-title">显示的列</div>
            <Checkbox
              className="dm-check-list"
              size="small"
              direction="vertical"
              options={options}
              value={props.columns}
              onChange={function (values) {
                const toggled = DISPLAY_FIELD_ORDER.find(function (fieldKey) {
                  return values.includes(fieldKey) !== props.columns.includes(fieldKey);
                });
                if (toggled) props.onChange(toggleColumn(props.columns, toggled));
              }}
            />
            <div class="dm-popover-foot">
              <Button type="link" size="small" onClick={function () { props.onChange(props.defaultColumns.slice()); }}>
                恢复默认
              </Button>
            </div>
          </div>
        );
      }}
    </Popover>
  );
}
