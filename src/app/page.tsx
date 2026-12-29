"use client";
import { useState } from "react";
import dynamic from "next/dynamic";
import { DirectionProvider } from "@radix-ui/react-direction";
import { Tooltip } from "radix-ui";
import { Toaster } from "sonner";
import { MotionConfig, motion } from "motion/react";
import {
  UserRound,
  Headset,
  ShieldCheck,
  RotateCcw,
  ChevronsDown,
  PanelsTopLeft,
} from "lucide-react";
import { Context, usePlatform, useApp } from "../store/platformStore";
import { Storefront } from "../components/Storefront";
import { Overlay } from "../components/ui";
import { clearFiles } from "../components/Files";
const Office = dynamic(
  () => import("../components/Office").then((m) => m.Office),
  {
    loading: () => (
      <main className="boot">
        <span className="spinner" />
      </main>
    ),
  },
);
function Preview() {
  const { t, role, switchRole, reset } = useApp();
  const [mini, fold] = useState(false),
    [confirm, ask] = useState(false);
  const title = t("معاينة الأدوار — سناء تورز", "Role preview — Sana Tours");
  return (
    <>
      <nav
        aria-label={title}
        className={"preview noprint row " + (mini ? "folded" : "")}
      >
        {mini ? (
          <button
            className="row"
            aria-label={title}
            title={title}
            onClick={() => fold(false)}
          >
            <PanelsTopLeft size={18} />
            {t("معاينة الأدوار", "Preview")}
          </button>
        ) : (
          <>
            <div className="roles row">
              {(["client", "agent", "admin"] as const).map((r, i) => {
                const Icon = [UserRound, Headset, ShieldCheck][i];
                return (
                  <button
                    key={r}
                    className={"row " + (role === r ? "active" : "")}
                    aria-pressed={role === r}
                    onClick={() => switchRole(r)}
                  >
                    {role === r && (
                      <motion.i
                        transition={{ duration: 0.18 }}
                        layoutId="demo-tab"
                      />
                    )}
                    <Icon size={16} />
                    <span>
                      {
                        [
                          t("بوابة العميل", "Customer"),
                          t("لوحة الموظف", "Agent"),
                          t("لوحة المدير", "Manager"),
                        ][i]
                      }
                    </span>
                  </button>
                );
              })}
            </div>
            <button
              aria-label={t("إعادة ضبط العرض", "Reset demo")}
              title={t("إعادة ضبط العرض", "Reset demo")}
              onClick={() => ask(true)}
            >
              <RotateCcw size={16} />
            </button>
            <button
              aria-label={t("طي الشريط", "Minimize")}
              title={title}
              onClick={() => fold(true)}
            >
              <ChevronsDown size={18} />
            </button>
          </>
        )}
      </nav>
      {confirm && (
        <Overlay
          title={t("إعادة ضبط العرض", "Reset demo")}
          close={() => ask(false)}
        >
          <p>
            {t(
              "ستُحذف التعديلات والطلبات والملفات التجريبية من هذا المتصفح.",
              "This removes demo changes, requests and files in this browser.",
            )}
          </p>
          <div className="between">
            <button className="outline" onClick={() => ask(false)}>
              {t("إلغاء", "Cancel")}
            </button>
            <button
              className="primary"
              onClick={() => {
                ask(false);
                void clearFiles().catch(() => {});
                void reset();
              }}
            >
              {t("إعادة ضبط العرض", "Reset demo")}
            </button>
          </div>
        </Overlay>
      )}
    </>
  );
}
export default function App() {
  const app = usePlatform(),
    { role, page, en, d } = app,
    dir = en ? "ltr" : "rtl";
  if (!d)
    return (
      <main className="boot">
        {app.error ? (
          <button onClick={() => location.reload()}>
            إعادة المحاولة / Retry
          </button>
        ) : (
          <span className="spinner" />
        )}
      </main>
    );
  return (
    <Context.Provider value={app}>
      <DirectionProvider dir={dir}>
        <MotionConfig reducedMotion="user" transition={{ duration: 0.18 }}>
          <Tooltip.Provider delayDuration={150}>
            <div dir={dir}>
              <a href="#main" className="skip">
                {app.t("انتقل للمحتوى", "Skip to content")}
              </a>
              <div id="main" tabIndex={-1}>
                {(role === "client" ||
                  page === "results" ||
                  page === "checkout") && (
                  <div hidden={role !== "client"}>
                    <Storefront key={app.epoch} />
                  </div>
                )}
                {role !== "client" && <Office key={role} />}
              </div>
              <Preview />
              <Toaster
                dir={dir}
                position="top-center"
                duration={2600}
                closeButton
              />
            </div>
          </Tooltip.Provider>
        </MotionConfig>
      </DirectionProvider>
    </Context.Provider>
  );
}
