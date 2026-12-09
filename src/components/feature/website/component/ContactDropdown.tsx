import { useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function ContactDropdown({ mobile = false, onNavigate }: {
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [panelPosition, setPanelPosition] = useState<{ top: number; left: number }>();
  const panelId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const links = [
    { path: "/contact", label: t("website.contact.form.title") },
    { path: "/contactlist", label: t("website.footer.contactUs") },
  ];
  const active = links.some(({ path }) => path === pathname);

  const openMenu = () => {
    if (!mobile && trigger.current) {
      const { bottom, left, right } = trigger.current.getBoundingClientRect();
      const isRtl = getComputedStyle(trigger.current).direction === "rtl";
      const panelWidth = 224;
      const start = isRtl ? left : right - panelWidth;
      setPanelPosition({
        top: bottom,
        left: Math.max(8, Math.min(start, window.innerWidth - panelWidth - 8)),
      });
    }
    setOpen(true);
  };

  return (
    <div
      className="relative shrink-0"
      onPointerEnter={(event) => {
        if (!mobile && event.pointerType === "mouse") openMenu();
      }}
      onPointerLeave={(event) => {
        if (!mobile && event.pointerType === "mouse" && !event.currentTarget.contains(document.activeElement)) {
          setOpen(false);
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={(event) => {
          if (!open || (!mobile && event.detail > 0)) openMenu();
          else setOpen(false);
        }}
        className={`flex items-center gap-1 whitespace-nowrap rounded-lg transition-colors hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 ${mobile ? "w-full justify-between px-4 py-3 font-semibold" : "px-2 py-2 text-sm font-medium leading-5 2xl:px-2.5 2xl:text-base"} ${active || open ? "bg-blue-50 text-blue-700" : "text-gray-700"}`}
      >
        {t("nav.contact")}
        <ChevronDown size={15} aria-hidden="true" className={`transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul
          id={panelId}
          style={mobile ? undefined : panelPosition}
          className={mobile
            ? "ms-4 border-s border-gray-200 ps-2"
            : "fixed z-50 w-56 rounded-b-lg border border-gray-200 bg-white py-1 shadow-md"}
        >
          {links.map(({ path, label }) => (
            <li key={path}>
              <NavLink
                to={path}
                onClick={() => { setOpen(false); onNavigate?.(); }}
                className={({ isActive }) => `block whitespace-nowrap px-4 py-2 text-sm hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600 ${isActive ? "bg-blue-50 font-semibold text-blue-700" : "text-gray-700"}`}
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
