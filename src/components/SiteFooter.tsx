import Link from "next/link";
import Logo from "./Logo";

const COLUMNS = [
  {
    title: "產品",
    links: [
      { href: "/#features", label: "產品功能" },
      { href: "/#how", label: "運作方式" },
      { href: "/#report", label: "評估報告" },
    ],
  },
  {
    title: "開始",
    links: [
      { href: "/practice", label: "開始練習" },
      { href: "/#faq", label: "常見問題" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-line bg-ink">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-[2fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-sm leading-relaxed text-stone-500">
            把職缺描述交給 AI 面試官，用一場真實節奏的模擬面試，找出你回答裡缺的那一塊。
          </p>
        </div>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">
              {col.title}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-stone-300 transition hover:text-accent">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-6 text-xs text-stone-600 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 AI 面試模擬器</span>
          <span>題目與評估由 OpenAI 模型產生，僅供練習參考</span>
        </div>
      </div>
    </footer>
  );
}
