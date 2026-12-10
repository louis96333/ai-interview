import Link from "next/link";
import ReportCard from "@/components/ReportCard";
import type { Dimensions } from "@/lib/interview";

const SAMPLE_DIMENSIONS: Dimensions = {
  technicalDepth: {
    score: 75,
    comment: "展示了投放 Meta 廣告的實務經驗，特別是 A/B 測試的方式，但描述具體結果和調整過程方面需加強。",
  },
  communication: {
    score: 65,
    comment: "回答表達清晰，但在案例分享和數據分析的細節不足，盡量用具體數據支撐主張會更有說服力。",
  },
  initiative: {
    score: 70,
    comment: "提到透過不同素材進行測試，顯示一定的主動性，但缺少對策略背後思考的深入分析。",
  },
};

const ROLES = [
  "前端工程師",
  "產品經理",
  "數位行銷",
  "資料分析師",
  "後端工程師",
  "UI/UX 設計師",
  "業務開發",
  "專案經理",
  "人資專員",
  "財務分析",
];

const FEATURES = [
  {
    no: "01",
    title: "依職缺量身出題",
    body: "貼上任何職缺描述，面試官會從中抓出核心能力，提出真正會被問到的問題，而不是網路上的通用題庫。",
    wide: true,
  },
  {
    no: "02",
    title: "會追問的面試官",
    body: "回答太籠統？它會針對你剛說的內容繼續深挖，就像真實面試一樣。",
  },
  {
    no: "03",
    title: "自訂題數",
    body: "趕時間練 1 題，認真準備練 10 題，節奏由你決定。",
  },
  {
    no: "04",
    title: "三面向評分報告",
    body: "技術深度、溝通表達、主動性與創意分開評分，一眼看出該補強哪裡。",
  },
  {
    no: "05",
    title: "逐題參考回答",
    body: "每一題都附上一段可直接說出口的示範回答，延續你的經驗、補上缺漏的細節與成果。",
  },
];

const STEPS = [
  { title: "貼上職缺描述", body: "從求職網站複製 JD，貼進來，選擇想練習的題數。" },
  { title: "逐題作答", body: "像真實面試一樣回答。面試官會依你的回答追問或換題。" },
  { title: "拿到評估報告", body: "總分、三面向評分、逐題回饋與參考回答，一次到位。" },
];

const FAQ = [
  {
    q: "需要註冊或付費嗎？",
    a: "不需要註冊，本服務也不收費。我們採自備金鑰（BYOK）模式：在右上角「API Key」填入你自己的 OpenAI API Key 即可開始，模型用量直接由你的 OpenAI 帳戶計費。",
  },
  {
    q: "我的 API Key 安全嗎？",
    a: "金鑰只存在你這個瀏覽器的 localStorage，不會存到我們的伺服器。每次面試請求時會把金鑰帶給本站 API 代你呼叫 OpenAI，用完即丟、不寫入紀錄。建議在 OpenAI 後台為金鑰設定用量上限，並避免在公用電腦上儲存。",
  },
  {
    q: "可以練習英文面試嗎？",
    a: "可以。面試官會使用與職缺描述相同的語言提問與評估，貼上英文 JD 就會用英文進行。",
  },
  {
    q: "我的回答會被保存嗎？",
    a: "本服務不會把你的對話存進資料庫。對話內容只保留在你的瀏覽器分頁中，並在產生題目與評估時，透過你的金鑰傳送給 OpenAI 模型處理；關閉或重新整理頁面後就會消失。",
  },
  {
    q: "評分準確嗎？",
    a: "評分由 AI 依職缺需求與回答內容給出，適合用來找出盲點與練習方向，但不代表任何公司的實際錄取標準。",
  },
];

export default function Landing() {
  return (
    <main>
      {/* Hero */}
      <section className="bg-noise relative overflow-hidden">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
        <div className="absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-accent/20 blur-[120px]" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-24 pt-20 lg:grid-cols-[1.05fr_1fr] lg:pt-28">
          <div>
            <div className="animate-rise inline-flex items-center gap-2 rounded-full border border-line bg-white/[0.03] px-3.5 py-1.5 text-xs text-stone-300">
              <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_2px_rgb(245_165_36/0.6)]" />
              AI 模擬面試 · 即時評分與回饋
            </div>
            <h1
              className="animate-rise mt-7 font-serif text-5xl font-black leading-[1.15] tracking-tight text-stone-50 sm:text-6xl"
              style={{ animationDelay: "80ms" }}
            >
              下一場面試，
              <br />
              <span className="bg-gradient-to-r from-accent-soft via-accent to-orange-500 bg-clip-text text-transparent">
                先在這裡練過。
              </span>
            </h1>
            <p
              className="animate-rise mt-6 max-w-lg text-lg leading-relaxed text-stone-400"
              style={{ animationDelay: "160ms" }}
            >
              貼上職缺描述，AI 面試官依職缺出題、針對你的回答追問，最後給你一份有分數、有建議、有參考回答的評估報告。
            </p>
            <div
              className="animate-rise mt-9 flex flex-wrap items-center gap-4"
              style={{ animationDelay: "240ms" }}
            >
              <Link
                href="/practice"
                className="group inline-flex items-center gap-2 rounded-full bg-accent px-7 py-3.5 font-semibold text-ink shadow-[0_10px_40px_-10px_rgb(245_165_36/0.8)] transition hover:bg-accent-soft"
              >
                免費開始練習
                <span className="transition group-hover:translate-x-1">→</span>
              </Link>
              <Link
                href="#how"
                className="rounded-full border border-line px-6 py-3.5 font-medium text-stone-300 transition hover:border-stone-500 hover:text-stone-100"
              >
                看看怎麼運作
              </Link>
            </div>
            <p className="animate-rise mt-6 text-xs text-stone-600" style={{ animationDelay: "320ms" }}>
              不需註冊 · 自備 OpenAI API Key · 支援中英文面試
            </p>
          </div>

          <div className="animate-rise relative" style={{ animationDelay: "200ms" }}>
            <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-accent/20 via-transparent to-transparent blur-2xl" />
            <div className="relative transition duration-500 lg:rotate-[1.2deg] lg:hover:rotate-0">
              <ReportCard overallScore={70} dimensions={SAMPLE_DIMENSIONS} />
            </div>
            <div className="absolute -bottom-14 -left-4 hidden rotate-[-3deg] rounded-xl border border-line bg-ink/95 px-4 py-3 text-sm shadow-xl sm:block">
              <div className="text-[11px] text-stone-500">面試官追問</div>
              <div className="mt-0.5 text-stone-200">「那次 A/B 測試，CPA 具體降了多少？」</div>
            </div>
          </div>
        </div>
      </section>

      {/* 適用職缺 */}
      <section className="border-y border-line bg-panel/60 py-5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-3 gap-y-2 px-5 text-sm">
          <span className="mr-2 text-stone-500">適用任何職缺：</span>
          {ROLES.map((r) => (
            <span key={r} className="rounded-full border border-line px-3 py-1 text-stone-300">
              {r}
            </span>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-20">
        <div className="mx-auto max-w-6xl px-5 py-28">
          <SectionHeading eyebrow="Features" title="不是題庫，是一位會思考的面試官" />
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {FEATURES.map((f) => (
              <article
                key={f.no}
                className={`group relative overflow-hidden rounded-2xl border border-line bg-panel p-7 transition hover:border-accent/40 ${
                  f.wide ? "md:col-span-2" : ""
                }`}
              >
                <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-accent/0 blur-2xl transition group-hover:bg-accent/15" />
                <div className="font-mono text-xs text-accent">{f.no}</div>
                <h3 className="mt-6 font-serif text-2xl font-bold text-stone-100">{f.title}</h3>
                <p className="mt-3 max-w-md leading-relaxed text-stone-400">{f.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="scroll-mt-20 border-y border-line bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-28">
          <SectionHeading eyebrow="How it works" title="三個步驟，完成一場模擬面試" />
          <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative">
                <div className="flex items-center gap-4">
                  <span className="font-serif text-6xl font-black text-transparent [-webkit-text-stroke:1px_rgb(245_165_36/0.7)]">
                    {i + 1}
                  </span>
                  {i < STEPS.length - 1 && (
                    <span className="hidden h-px flex-1 bg-gradient-to-r from-white/15 to-transparent md:block" />
                  )}
                </div>
                <h3 className="mt-4 text-xl font-semibold text-stone-100">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-stone-400">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Report showcase */}
      <section id="report" className="scroll-mt-20">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-28 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="The report" title="知道哪裡不夠好，更知道怎麼說會更好" align="left" />
            <ul className="mt-8 space-y-4 text-stone-300">
              {[
                "0–100 總分，搭配技術深度、溝通表達、主動性三個面向",
                "每一題的分數與具體回饋，點出缺的是數據、細節還是結構",
                "逐題參考回答：延續你的經驗，示範更完整的說法",
                "整理出你的優點與 2–4 個可立即執行的改進建議",
              ].map((t) => (
                <li key={t} className="flex gap-3">
                  <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <span className="leading-relaxed">{t}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-line bg-panel p-6 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div className="font-medium text-stone-100">Q2. 你如何優化廣告的轉換成本？</div>
              <div className="shrink-0 font-mono text-sm font-semibold text-rose-400">4 / 10</div>
            </div>
            <div className="mt-4 rounded-xl border border-line bg-ink/60 p-4">
              <div className="text-xs text-stone-500">你的回答</div>
              <p className="mt-1.5 text-sm text-stone-400">我會用 A/B 測試不同素材，留下點擊率高的版本。</p>
            </div>
            <div className="mt-3 rounded-xl border border-accent/30 bg-accent/[0.07] p-4">
              <div className="text-xs font-semibold text-accent">參考回答</div>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-200">
                我會先定義要優化的是 CPA，而不只是點擊率。測試時固定受眾與預算，一次只改一個變因，跑滿足夠的轉換量再判斷；勝出版本放大預算後，持續觀察 CPA 是否穩定，再規劃下一輪測試。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 border-t border-line">
        <div className="mx-auto max-w-3xl px-5 py-28">
          <SectionHeading eyebrow="FAQ" title="常見問題" />
          <div className="mt-12 divide-y divide-line border-y border-line">
            {FAQ.map((item) => (
              <details key={item.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium text-stone-100 [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span className="text-2xl font-light text-accent transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 leading-relaxed text-stone-400">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 pb-28">
        <div className="bg-noise relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-accent/30 bg-gradient-to-br from-accent/20 via-panel to-panel px-8 py-16 text-center sm:py-20">
          <div className="bg-grid absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
          <div className="relative">
            <h2 className="font-serif text-4xl font-black text-stone-50 sm:text-5xl">準備好了嗎？</h2>
            <p className="mx-auto mt-4 max-w-md text-stone-300">
              挑一個你想拿下的職缺，現在就來一場模擬面試。
            </p>
            <Link
              href="/practice"
              className="mt-9 inline-flex items-center gap-2 rounded-full bg-stone-50 px-8 py-4 font-semibold text-ink transition hover:bg-accent"
            >
              開始模擬面試 →
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}

function SectionHeading({
  eyebrow,
  title,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  align?: "center" | "left";
}) {
  return (
    <div className={align === "center" ? "text-center" : ""}>
      <div className="font-mono text-xs uppercase tracking-[0.3em] text-accent">{eyebrow}</div>
      <h2 className="mt-4 font-serif text-3xl font-black leading-snug text-stone-50 sm:text-4xl">
        {title}
      </h2>
    </div>
  );
}
