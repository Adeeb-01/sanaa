import { useEffect, useState } from "react";
import { Paperclip, LockKeyhole, FileCheck2 } from "lucide-react";
import { useApp } from "../store/platformStore";
async function database() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open("sana-preview-files", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("files");
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
  });
}
export async function clearFiles() {
  const db = await database();
  db.transaction("files", "readwrite").objectStore("files").clear();
  db.close();
}
export function Upload({
  title,
  value,
  save,
  required = false,
  pdf = false,
}: {
  title: string;
  value?: string;
  save: (id: string) => void;
  required?: boolean;
  pdf?: boolean;
}) {
  const { t, notify } = useApp(),
    [busy, set] = useState(false);
  async function upload(f?: File) {
    if (!f) return;
    if (
      f.size > 8000000 ||
      !(
        pdf
          ? ["application/pdf"]
          : ["image/jpeg", "image/png", "application/pdf"]
      ).includes(f.type)
    )
      return notify(
        t("راجع نوع الملف وحجمه • حتى 8 MB", "Check format • 8 MB maximum"),
      );
    set(true);
    try {
      const id = crypto.randomUUID(),
        db = await database();
      const tx = db.transaction("files", "readwrite");
      tx.objectStore("files").put(f, id);
      tx.oncomplete = () => {
        save(id);
        set(false);
        db.close();
      };
      tx.onabort = () => {
        set(false);
        notify(t("تعذّر الحفظ", "Storage failed"));
      };
    } catch {
      set(false);
      notify(t("تعذّر رفع الملف", "Upload failed"));
    }
  }
  return (
    <label
      className="upload row"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        void upload(e.dataTransfer.files[0]);
      }}
    >
      {value ? <FileCheck2 className="green" /> : <Paperclip />}
      <span>
        {title} {required ? "*" : t("(اختياري)", "(optional)")}
        <small>
          {busy
            ? "…"
            : value
              ? t("تم الإرفاق • استبدال", "Attached • replace")
              : t("اسحب ملفاً أو اضغط للاختيار", "Drop a file or browse")}{" "}
          • {pdf ? "PDF" : "JPG / PNG / PDF"}
        </small>
      </span>
      <input
        type="file"
        className="sr-only"
        accept={
          pdf ? "application/pdf" : "image/jpeg,image/png,application/pdf"
        }
        onChange={(e) => upload(e.target.files?.[0])}
      />
    </label>
  );
}
export function FileLink({ id, label }: { id: string; label: string }) {
  const { t, notify } = useApp(),
    [url, set] = useState(""),
    [left, tick] = useState(60);
  useEffect(() => {
    if (!url) return;
    const tm = setInterval(() => tick((x) => x - 1), 1000);
    return () => {
      clearInterval(tm);
      URL.revokeObjectURL(url);
    };
  }, [url]);
  useEffect(() => {
    if (!left) set("");
  }, [left]);
  async function open() {
    try {
      const db = await database(),
        r = db.transaction("files").objectStore("files").get(id);
      r.onsuccess = () => {
        db.close();
        if (r.result) {
          tick(60);
          set(URL.createObjectURL(r.result));
        } else notify(t("الملف غير متاح", "File unavailable"));
      };
    } catch {
      notify(t("الملف غير متاح", "File unavailable"));
    }
  }
  return url ? (
    <a className="outline" href={url} target="_blank" rel="noreferrer">
      {label} • {left}s
    </a>
  ) : (
    <button className="link row" onClick={open}>
      <LockKeyhole size={15} />
      {label} • {t("رابط تجريبي 60 ثانية", "60s preview link")}
    </button>
  );
}
