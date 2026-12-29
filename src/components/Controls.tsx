import { useState, useSyncExternalStore, type ReactNode } from "react";
import { Popover, Select } from "radix-ui";
import { Drawer } from "vaul";
import {
  Check,
  ChevronDown,
  X,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { DayPicker } from "react-day-picker";
import { ar } from "date-fns/locale/ar";
import { enGB } from "date-fns/locale/en-GB";
import { format, parseISO, addYears } from "date-fns";
import { useApp } from "../store/platformStore";
import { dateText } from "../engine/catalog";
const media = "(max-width: 760px)";
function watch(cb: () => void) {
  const m = window.matchMedia(media);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
}
export const useMobile = () =>
  useSyncExternalStore(
    watch,
    () => window.matchMedia(media).matches,
    () => false,
  );
export function Choice({
  label,
  value,
  options,
  change,
}: {
  label: string;
  value: string | number;
  options: (string | [string, string])[];
  change: (id: string) => void;
}) {
  const { en } = useApp();
  return (
    <Select.Root
      dir={en ? "ltr" : "rtl"}
      value={"v" + value}
      onValueChange={(v) => change(v.slice(1))}
    >
      <Select.Trigger
        type="button"
        className="choice between"
        aria-label={label}
      >
        <Select.Value />
        <Select.Icon>
          <ChevronDown size={16} />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          className="choice-list"
          position="popper"
          sideOffset={4}
          collisionPadding={12}
        >
          <Select.Viewport>
            {options.map((opt, i) => {
              const [key, label] = typeof opt === "string" ? [i, opt] : opt;
              return (
                <Select.Item key={key} value={"v" + key} className="between">
                  <Select.ItemText>{label}</Select.ItemText>
                  <Select.ItemIndicator>
                    <Check size={16} />
                  </Select.ItemIndicator>
                </Select.Item>
              );
            })}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
export function Picker({
  title,
  button,
  children,
  className = "",
  onToggle,
}: {
  title: string;
  button: ReactNode;
  children: (close: () => void) => ReactNode;
  className?: string;
  onToggle?: (b: boolean) => void;
}) {
  const mobile = useMobile(),
    [open, O] = useState(false),
    { t } = useApp();
  function set(v: boolean) {
    O(v);
    onToggle?.(v);
  }
  if (mobile)
    return (
      <Drawer.Root open={open} onOpenChange={set}>
        <Drawer.Trigger asChild>{button}</Drawer.Trigger>
        <Drawer.Portal>
          <Drawer.Overlay className="shade" />
          <Drawer.Content
            className={"sheet " + className}
            aria-describedby={undefined}
          >
            <Drawer.Handle />
            <div className="modalhead between">
              <Drawer.Title>{title}</Drawer.Title>
              <Drawer.Close aria-label={t("إغلاق", "Close")} className="icon">
                <X size={18} />
              </Drawer.Close>
            </div>
            <div className="modalbody">{children(() => set(false))}</div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    );
  return (
    <Popover.Root open={open} onOpenChange={set}>
      <Popover.Trigger asChild>{button}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          collisionBoundary={
            typeof document === "undefined"
              ? undefined
              : document.getElementById("main")
          }
          align="start"
          sideOffset={8}
          collisionPadding={16}
          aria-label={title}
          className={"popup " + className}
        >
          {children(() => set(false))}
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
export function Calendar({
  value,
  until,
  min,
  label,
  set,
  expiry = false,
}: {
  value: string;
  until?: string;
  min: string;
  label: string;
  set: (v: string, end?: string) => void;
  expiry?: boolean;
}) {
  const { t, en } = useApp(),
    mobile = useMobile(),
    [start, S] = useState(""),
    [month, M] = useState(parseISO(value || min));
  const range = until !== undefined,
    dir = en ? "ltr" : "rtl",
    end = addYears(parseISO(min), expiry ? 25 : 2);
  const common = {
    dir,
    locale: en ? enGB : ar,
    numerals: "latn" as const,
    numberOfMonths: mobile || expiry ? 1 : 2,
    month,
    onMonthChange: M,
    startMonth: parseISO(min),
    formatters: {
      formatWeekdayName: (date: Date) =>
        format(date, en ? "EEE" : "EEEE", { locale: en ? enGB : ar }),
    },
    endMonth: end,
    disabled: { before: parseISO(min) },
  };
  return (
    <Picker
      title={label}
      className="calendar"
      onToggle={(v) => {
        if (v) {
          S("");
          M(parseISO(value || min));
        }
      }}
      button={
        <button
          type="button"
          className={expiry ? "choice between" : "field date"}
          aria-label={label}
        >
          <CalendarDays size={20} />
          {expiry ? (
            <bdi>{value || t("اختر التاريخ", "Select date")}</bdi>
          ) : (
            <span>
              <small>{label}</small>
              <strong>
                {dateText(value, t, true)}
                {range && (
                  <>
                    {" "}
                    <i>–</i> {dateText(until, t, true)}
                  </>
                )}
              </strong>
            </span>
          )}
          <ChevronDown size={16} />
        </button>
      }
    >
      {(close) => (
        <div className="stack">
          {expiry && (
            <div className="row year">
              <button
                className="icon"
                type="button"
                aria-label="-1"
                disabled={month.getFullYear() <= parseISO(min).getFullYear()}
                onClick={() => M(addYears(month, -1))}
              >
                <ChevronLeft size={16} />
              </button>
              <Choice
                label={t("السنة", "Year")}
                value={month.getFullYear()}
                options={Array.from({ length: 26 }, (_, i) => {
                  const y = String(parseISO(min).getFullYear() + i);
                  return [y, y];
                })}
                change={(s) => M(new Date(+s, month.getMonth(), 1))}
              />
              <button
                type="button"
                className="icon"
                aria-label="+1"
                disabled={month.getFullYear() >= end.getFullYear()}
                onClick={() => M(addYears(month, 1))}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
          {range ? (
            <>
              <strong aria-live="polite">
                {start
                  ? t("اختر تاريخ العودة", "Choose your return date")
                  : t("اختر تاريخ المغادرة", "Choose your departure date")}
              </strong>
              <DayPicker
                {...common}
                mode="range"
                selected={{
                  from: parseISO(start || value),
                  to: start ? undefined : parseISO(until),
                }}
                onSelect={(_, date) => {
                  const v = format(date, "yyyy-MM-dd");
                  if (!start || v < start) S(v);
                  else {
                    set(start, v);
                    close();
                  }
                }}
              />
            </>
          ) : (
            <DayPicker
              {...common}
              mode="single"
              required
              selected={value ? parseISO(value) : undefined}
              onSelect={(date) => {
                set(format(date, "yyyy-MM-dd"));
                close();
              }}
            />
          )}
        </div>
      )}
    </Picker>
  );
}
