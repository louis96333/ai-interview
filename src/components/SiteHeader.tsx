import Link from "next/link";
import Logo from "./Logo";
import { ApiKeyButton } from "./ApiKeySettings";

const NAV = [
  { href: "/#features", label: "產品功能" },
  { href: "/#how", label: "運作方式" },
  { href: "/#report", label: "評估報告" },
  { href: "/#faq", label: "常見問題" },
];

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-ink/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo />
        <nav className="hidden items-center gap-8 text-sm text-stone-400 md:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="transition hover:text-stone-100">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ApiKeyButton />
          <Link
            href="/practice"
            className="rounded-full bg-stone-100 px-4 py-2 text-sm font-semibold text-ink transition hover:bg-accent"
          >
            開始練習 →
          </Link>
        </div>
      </div>
    </header>
  );
}
