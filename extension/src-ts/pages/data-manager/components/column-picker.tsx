import { getFieldLabel, type ProfileFieldKey } from "../page-model";
import { toggleColumn } from "../lib/columns";
import { DISPLAY_FIELD_ORDER } from "../lib/field-groups";
import { Button, CheckboxList, Icon, Popover } from "../ui";

export function ColumnPicker(props: {
  columns: ProfileFieldKey[];
  defaultColumns: ProfileFieldKey[];
  onChange: (columns: ProfileFieldKey[]) => void;
}) {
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
            <CheckboxList
              compact
              options={DISPLAY_FIELD_ORDER.map(function (fieldKey) {
                // 至少保留一列：只剩一列时锁定它
                const locked = props.columns.length === 1 && props.columns.includes(fieldKey);
                return { value: fieldKey, label: getFieldLabel(fieldKey), disabled: locked };
              })}
              selected={props.columns}
              onToggle={function (fieldKey) { props.onChange(toggleColumn(props.columns, fieldKey)); }}
            />
            <div class="dm-popover-foot">
              <Button variant="link" onClick={function () { props.onChange(props.defaultColumns.slice()); }}>恢复默认</Button>
            </div>
          </div>
        );
      }}
    </Popover>
  );
}
