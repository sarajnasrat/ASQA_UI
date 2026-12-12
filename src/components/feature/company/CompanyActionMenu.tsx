import { useRef } from "react";
import { Button } from "primereact/button";
import type { MenuItem } from "primereact/menuitem";
import { TieredMenu } from "primereact/tieredmenu";

export default function CompanyActionMenu({ items, label, disabled }: {
  items: MenuItem[];
  label: string;
  disabled?: boolean;
}) {
  const menu = useRef<TieredMenu>(null);

  return (
    <div className="flex justify-center">
      <TieredMenu model={items} popup ref={menu} />
      <Button
        icon="pi pi-ellipsis-v"
        aria-label={label}
        className="p-button-text p-button-sm"
        disabled={disabled}
        onClick={(event) => menu.current?.toggle(event)}
      />
    </div>
  );
}
