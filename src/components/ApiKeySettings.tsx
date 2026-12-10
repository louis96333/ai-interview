"use client";

import { useEffect, useRef, useState } from "react";
import {
  clearApiKey,
  maskApiKey,
  onOpenApiKeySettings,
  openApiKeySettings,
  setApiKey,
  useApiKey,
} from "@/lib/apiKeyStore";

/** Header 上的按鈕：顯示是否已設定金鑰，點擊開啟設定視窗 */
export function ApiKeyButton() {
  const apiKey = useApiKey();
  const ready = Boolean(apiKey);

  return (
    <button
      type="button"
      onClick={openApiKeySettings}
      className="flex items-center gap-2 rounded-full border border-line px-3.5 py-2 text-sm text-stone-300 transition hover:border-stone-500 hover:text-stone-100"
    >
      <span
        className={`h-2 w-2 rounded-full ${
          apiKey === null ? "bg-stone-600" : ready ? "bg-emerald-400" : "bg-rose-400"
        }`}
      />
      <span className="hidden sm:inline">API Key</span>
      <span className="sm:hidden">金鑰</span>
    </button>
  );
}

/** 全站共用的設定視窗，掛在 layout，透過 openApiKeySettings() 開啟 */
export default function ApiKeySettings() {
  const apiKey = useApiKey();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState("");
  const [reveal, setReveal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(
    () =>
      onOpenApiKeySettings(() => {
        setDraft("");
        setReveal(false);
        setError(null);
        setSaved(false);
        dialogRef.current?.showModal();
      }),
    [],
  );

  function close() {
    dialogRef.current?.close();
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    const value = draft.trim();
    if (!value) return setError("請輸入 API Key");
    if (/\s/.test(value)) return setError("API Key 不應包含空白");
    if (!value.startsWith("sk-")) return setError("OpenAI API Key 通常以「sk-」開頭，請確認是否貼錯");
    setApiKey(value);
    setDraft("");
    setError(null);
    setSaved(true);
  }

  function remove() {
    clearApiKey();
    setSaved(false);
  }

  return (
    <dialog
      ref={dialogRef}
      onClick={(e) => {
        if (e.target === dialogRef.current) close(); // 點背景關閉
      }}
      className="m-auto w-[min(92vw,30rem)] rounded-2xl border border-line bg-panel p-0 text-stone-200 shadow-2xl shadow-black/60 backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <form onSubmit={save} className="p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.25em] text-accent">
              Bring your own key
            </div>
            <h2 className="mt-1 font-serif text-2xl font-bold text-stone-50">API Key 設定</h2>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="關閉"
            className="text-2xl leading-none text-stone-500 transition hover:text-stone-200"
          >
            ×
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-stone-400">
          本服務使用你自己的 OpenAI API Key 產生題目與評估，費用由你的 OpenAI 帳戶支付。
        </p>

        <div className="mt-5 rounded-xl border border-line bg-ink/60 px-4 py-3 text-sm">
          <span className="text-stone-500">目前狀態：</span>
          {apiKey ? (
            <span className="text-emerald-400">
              已設定 <span className="font-mono text-stone-300">{maskApiKey(apiKey)}</span>
            </span>
          ) : (
            <span className="text-rose-400">尚未設定</span>
          )}
        </div>

        <label htmlFor="api-key" className="mt-5 block text-sm font-semibold text-stone-200">
          {apiKey ? "更換 API Key" : "OpenAI API Key"}
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="api-key"
            type={reveal ? "text" : "password"}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setError(null);
              setSaved(false);
            }}
            placeholder="sk-..."
            autoComplete="off"
            spellCheck={false}
            className="min-w-0 flex-1 rounded-xl border border-line bg-ink/70 px-4 py-3 font-mono text-sm text-stone-100 outline-none transition placeholder:text-stone-600 focus:border-accent/60 focus:ring-4 focus:ring-accent/10"
          />
          <button
            type="button"
            onClick={() => setReveal((v) => !v)}
            className="shrink-0 rounded-xl border border-line px-3 text-xs text-stone-400 transition hover:text-stone-100"
          >
            {reveal ? "隱藏" : "顯示"}
          </button>
        </div>
        {error && <p className="mt-2 text-sm text-rose-400">{error}</p>}
        {saved && <p className="mt-2 text-sm text-emerald-400">已儲存，可以開始面試了。</p>}
        <a
          href="https://platform.openai.com/api-keys"
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-block text-xs text-accent underline-offset-4 hover:underline"
        >
          還沒有金鑰？到 OpenAI 後台建立 ↗
        </a>

        <ul className="mt-5 space-y-1.5 border-t border-line pt-4 text-xs leading-relaxed text-stone-500">
          <li>· 金鑰只存在這個瀏覽器的 localStorage，不會存到我們的伺服器。</li>
          <li>· 每次面試請求會把金鑰帶給本站 API，用來代你呼叫 OpenAI，用完即丟。</li>
          <li>· 請勿在公用電腦上儲存金鑰；建議在 OpenAI 後台為金鑰設定用量上限。</li>
        </ul>

        <div className="mt-6 flex items-center justify-between gap-3">
          {apiKey ? (
            <button
              type="button"
              onClick={remove}
              className="text-sm text-stone-500 transition hover:text-rose-400"
            >
              清除金鑰
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={close}
              className="rounded-full border border-line px-5 py-2.5 text-sm text-stone-300 transition hover:text-stone-100"
            >
              {saved ? "完成" : "取消"}
            </button>
            <button
              type="submit"
              disabled={!draft.trim()}
              className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-40"
            >
              儲存
            </button>
          </div>
        </div>
      </form>
    </dialog>
  );
}
