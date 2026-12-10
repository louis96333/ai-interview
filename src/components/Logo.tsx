import Link from "next/link";

export default function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2.5" aria-label="AI 面試模擬器 首頁">
      <span className="relative grid h-8 w-8 place-items-center rounded-lg bg-accent text-ink shadow-[0_0_24px_-4px_rgb(245_165_36/0.7)] transition group-hover:rotate-[-6deg]">
        <span className="font-serif text-base font-black leading-none">面</span>
      </span>
      <span className="font-serif text-lg font-bold tracking-wide text-stone-100">
        AI 面試模擬器
      </span>
    </Link>
  );
}
