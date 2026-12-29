import { type ReactNode, useState } from "react";
import { Dialog, Tooltip } from "radix-ui";
import { Drawer } from "vaul";
import { motion } from "motion/react";
import { useMobile } from "./Controls";
import { city } from "../engine/catalog";
import { Check, X, Plane, Luggage } from "lucide-react";
import { useApp } from "../store/platformStore";
import { airlines, carrier, duration, statuses } from "../engine/catalog";
import type { Segment } from "../types/flight";
export function Logo() {
  return (
    <span className="logo">
      <img
        width={150}
        height={150}
        src="/logo.png"
        alt="Sana Tours Travel & Tourism"
      />
    </span>
  );
}
export function Overlay({
  title,
  close,
  children,
  drawer = false,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  drawer?: boolean;
}) {
  const mobile = useMobile(),
    { en, t } = useApp();
  const header = (
    <div className="between modalhead">
      <h2>{title}</h2>
      <button className="icon" aria-label={t("إغلاق", "Close")} onClick={close}>
        <X size={18} />
      </button>
    </div>
  );
  if (mobile && drawer)
    return (
      <Drawer.Root
        open
        onOpenChange={(v) => {
          if (!v) close();
        }}
      >
        <Drawer.Portal>
          <Drawer.Overlay className="shade" />
          <Drawer.Content className="sheet" aria-describedby={undefined}>
            <Drawer.Title className="sr-only">{title}</Drawer.Title>
            <Drawer.Handle />
            {header}
            <div className="modalbody stack">{children}</div>
          </Drawer.Content>
        </Drawer.Portal>
      </Drawer.Root>
    );
  return (
    <Dialog.Root
      open
      onOpenChange={(v) => {
        if (!v) close();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="shade" />
        <Dialog.Content asChild aria-describedby={undefined}>
          <motion.div
            className={drawer ? "drawer" : "modal"}
            initial={{
              opacity: 0,
              x: drawer ? (en ? 44 : -44) : 0,
              y: drawer ? 0 : 8,
            }}
            animate={{ opacity: 1, x: 0, y: 0 }}
          >
            <Dialog.Title className="sr-only">{title}</Dialog.Title>
            {header}
            <div className="modalbody stack">{children}</div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
export function Switch({
  value,
  set,
  children,
}: {
  value: boolean;
  set: (v: boolean) => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className="switch row"
      role="switch"
      aria-checked={value}
      onClick={() => set(!value)}
    >
      <i />
      {children}
    </button>
  );
}
export function Status({ value }: { value: number }) {
  const { t } = useApp();
  return <span className={"badge status" + value}>{statuses(t)[value]}</span>;
}
export function Airline({ id }: { id: string }) {
  const { t } = useApp();
  return (
    <div className="row airline">
      <b style={{ color: airlines[id][2] }}>{id}</b>
      {carrier(id, t)}
    </div>
  );
}
export function Bag({ weight }: { weight: number }) {
  const { t } = useApp();
  return (
    <span className="badge row">
      <Luggage size={15} />
      {weight
        ? t("شامل " + weight + " كغ", weight + " kg included")
        : t("حقيبة يد 7 كغ", "7 kg cabin")}
    </span>
  );
}
export function Path({ legs }: { legs: Segment[] }) {
  const { t } = useApp(),
    a = legs[0],
    z = legs.at(-1)!;
  return (
    <div className="path">
      <div>
        <strong>{a.depart}</strong>
        <small>{a.from}</small>
      </div>
      <div>
        <small>
          {duration(
            legs.reduce((s, l) => s + l.minutes + l.wait, 0),
            t,
          )}
        </small>
        <div className="line">
          <i />
          {legs.slice(0, -1).map((l) => (
            <Stop key={l.no} code={l.to} wait={l.wait} />
          ))}
          <Plane size={16} />
        </div>
        {legs.length === 1 ? (
          <small className="green">{t("مباشر", "Nonstop")}</small>
        ) : (
          <small>
            {legs
              .slice(1)
              .map((l) => l.from)
              .join(" • ")}
          </small>
        )}
      </div>
      <div>
        <strong>
          {z.arrive}
          {z.day > 0 && <sup dir="ltr">+{z.day}</sup>}
        </strong>
        <small>{z.to}</small>
      </div>
    </div>
  );
}
export function Deema({ value }: { value: number }) {
  const { price, t } = useApp();
  return (
    <div className="deema row">
      <b>deema</b>
      <span>
        {t("5 دفعات مريحة × ", "5 instalments × ")}
        <strong>{price(value / 5)}</strong>
      </span>
    </div>
  );
}
export function Done() {
  return <Check size={17} className="green" />;
}
function Stop({ code, wait }: { code: string; wait: number }) {
  const { t } = useApp(),
    [show, set] = useState(false),
    title = city(code, t) + " • " + duration(wait, t);
  return (
    <Tooltip.Root open={show} onOpenChange={set}>
      <Tooltip.Trigger asChild>
        <button
          type="button"
          className="connection"
          aria-label={title}
          onClick={() => set(true)}
        >
          <i />
        </button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content className="tip" sideOffset={4}>
          {title}
          <Tooltip.Arrow />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
