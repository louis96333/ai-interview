"use client";

import { useEffect, useRef, useState } from "react";
import ReportCard, { scoreTone } from "@/components/ReportCard";
import { getApiKey, openApiKeySettings, useApiKey } from "@/lib/apiKeyStore";
import {
  API_KEY_HEADER,
  DEFAULT_QUESTIONS,
  MAX_QUESTIONS,
  MIN_QUESTIONS,
  type Evaluation,
  type InterviewResponse,
  type Message,
} from "@/lib/interview";

type Stage = "setup" | "interview" | "result";

const QUESTION_OPTIONS = Array.from(
  { length: MAX_QUESTIONS - MIN_QUESTIONS + 1 },
  (_, i) => MIN_QUESTIONS + i,
);

const STAGES: { key: Stage; label: string }[] = [
  { key: "setup", label: "設定職缺" },
  { key: "interview", label: "模擬面試" },
  { key: "result", label: "評估報告" },
];

const fieldClass =
  "w-full resize-y rounded-xl border border-line bg-ink/70 p-4 leading-relaxed text-stone-100 outline-none transition placeholder:text-stone-600 focus:border-accent/60 focus:ring-4 focus:ring-accent/10";

const primaryButton =
  "inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-ink shadow-[0_10px_30px_-10px_rgb(245_165_36/0.8)] transition hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none";

export default function InterviewApp() {
  const [stage, setStage] = useState<Stage>("setup");
  const [jobDescription, setJobDescription] = useState("");
  const [totalQuestions, setTotalQuestions] = useState(DEFAULT_QUESTIONS);
  const [history, setHistory] = useState<Message[]>([]);
  const [answer, setAnswer] = useState("");
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // 金鑰缺少或無效時，錯誤訊息旁顯示「前往設定」
  const [keyProblem, setKeyProblem] = useState(false);
  const apiKey = useApiKey();
  const hasKey = Boolean(apiKey);
  // 失敗時保留要重送的對話紀錄
  const [pendingHistory, setPendingHistory] = useState<Message[] | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (stage === "interview") bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, loading, stage]);

  useEffect(() => {
    if (stage === "result") window.scrollTo({ top: 0, behavior: "smooth" });
  }, [stage]);

  const questionNumber = history.filter((m) => m.role === "interviewer").length;

  async function callInterview(nextHistory: Message[]) {
    setLoading(true);
    setError(null);
    setKeyProblem(false);
    setPendingHistory(null);
    try {
      const res = await fetch("/interview", {
        method: "POST",
        headers: { "Content-Type": "application/json", [API_KEY_HEADER]: getApiKey() },
        body: JSON.stringify({ jobDescription, totalQuestions, history: nextHistory }),
      });
      const data = (await res.json()) as InterviewResponse | { error: string; code?: string };
      if (!res.ok || "error" in data) {
        if (res.status === 401) setKeyProblem(true);
        throw new Error("error" in data ? data.error : "發生錯誤，請稍後再試");
      }
      if (data.type === "question") {
        setHistory([...nextHistory, { role: "interviewer", content: data.question }]);
      } else {
        setEvaluation(data.evaluation);
        setStage("result");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "發生錯誤，請稍後再試");
      setPendingHistory(nextHistory);
    } finally {
      setLoading(false);
    }
  }

  function startInterview() {
    if (!jobDescription.trim() || loading) return;
    if (!getApiKey()) return openApiKeySettings();
    setStage("interview");
    setHistory([]);
    callInterview([]);
  }

  function submitAnswer() {
    const content = answer.trim();
    if (!content || loading) return;
    const nextHistory: Message[] = [...history, { role: "candidate", content }];
    setHistory(nextHistory);
    setAnswer("");
    callInterview(nextHistory);
  }

  function restart() {
    setStage("setup");
    setHistory([]);
    setAnswer("");
    setEvaluation(null);
    setError(null);
    setKeyProblem(false);
    setPendingHistory(null);
  }

  const stageIndex = STAGES.findIndex((s) => s.key === stage);

  return (
    <main className="relative flex flex-1 flex-col">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] overflow-hidden">
        <div className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)]" />
        <div className="absolute -top-48 left-1/2 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-accent/15 blur-[110px]" />
      </div>

      <div className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 py-12">
        {/* 步驟指示 */}
        <ol className="mb-10 flex items-center gap-3 text-xs">
          {STAGES.map((s, i) => (
            <li key={s.key} className="flex items-center gap-3">
              <span
                className={`flex items-center gap-2 ${
                  i <= stageIndex ? "text-stone-100" : "text-stone-600"
                }`}
              >
                <span
                  className={`grid h-6 w-6 place-items-center rounded-full border font-mono ${
                    i < stageIndex
                      ? "border-accent bg-accent text-ink"
                      : i === stageIndex
                        ? "border-accent text-accent"
                        : "border-line"
                  }`}
                >
                  {i + 1}
                </span>
                {s.label}
              </span>
              {i < STAGES.length - 1 && <span className="h-px w-8 bg-line sm:w-14" />}
            </li>
          ))}
        </ol>

        {stage === "setup" && (
          <section className="animate-rise">
            <h1 className="font-serif text-4xl font-black leading-tight text-stone-50">
              你想拿下哪個職缺？
            </h1>
            <p className="mt-3 text-stone-400">
              貼上職缺描述，面試官會依內容出題，並根據你的回答追問。
            </p>

            {apiKey === "" && (
              <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-accent/30 bg-accent/[0.07] p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="font-semibold text-stone-100">先設定你的 OpenAI API Key</div>
                  <p className="mt-1 text-sm text-stone-400">
                    本服務採自備金鑰（BYOK），金鑰只會存在你的瀏覽器。
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openApiKeySettings}
                  className="shrink-0 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-accent-soft"
                >
                  設定 API Key
                </button>
              </div>
            )}

            <div className="mt-8 rounded-2xl border border-line bg-panel/80 p-6 backdrop-blur sm:p-7">
              <label htmlFor="jd" className="text-sm font-semibold text-stone-200">
                職缺描述
              </label>
              <textarea
                id="jd"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="例如：前端工程師，熟悉 React / Next.js、TypeScript，有效能優化經驗……"
                rows={9}
                maxLength={8000}
                className={`${fieldClass} mt-3`}
              />
              <div className="mt-1.5 text-right font-mono text-xs text-stone-600">
                {jobDescription.length} / 8000
              </div>

              <div className="mt-5 text-sm font-semibold text-stone-200">面試題數</div>
              <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label="面試題數">
                {QUESTION_OPTIONS.map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={totalQuestions === n}
                    onClick={() => setTotalQuestions(n)}
                    className={`h-10 w-10 rounded-lg border font-mono text-sm transition ${
                      totalQuestions === n
                        ? "border-accent bg-accent font-semibold text-ink"
                        : "border-line text-stone-400 hover:border-stone-500 hover:text-stone-100"
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>

              <div className="mt-8 flex items-center justify-between gap-4 border-t border-line pt-6">
                <span className="text-xs text-stone-500">共 {totalQuestions} 題，答完即產生評估報告</span>
                <button
                  onClick={startInterview}
                  disabled={!jobDescription.trim() || loading || !hasKey}
                  title={hasKey ? undefined : "請先設定 API Key"}
                  className={primaryButton}
                >
                  開始面試 →
                </button>
              </div>
            </div>
          </section>
        )}

        {stage === "interview" && (
          <section className="flex flex-1 flex-col">
            <div className="flex items-end justify-between gap-4">
              <div>
                <div className="font-mono text-xs uppercase tracking-[0.25em] text-accent">
                  Question {String(Math.max(questionNumber, 1)).padStart(2, "0")}
                </div>
                <div className="mt-1 font-serif text-2xl font-bold text-stone-50">
                  第 {Math.max(questionNumber, 1)} 題
                  <span className="text-stone-600"> / {totalQuestions}</span>
                </div>
              </div>
              <button
                onClick={restart}
                disabled={loading}
                className="text-sm text-stone-500 transition hover:text-stone-200 disabled:opacity-40"
              >
                重新開始
              </button>
            </div>

            <div className="mt-4 flex gap-1.5">
              {QUESTION_OPTIONS.slice(0, totalQuestions).map((n) => (
                <span
                  key={n}
                  className={`h-1 flex-1 rounded-full transition-colors duration-500 ${
                    n <= questionNumber ? "bg-accent" : "bg-white/10"
                  }`}
                />
              ))}
            </div>

            <div className="mt-8 flex flex-col gap-5">
              {history.map((m, i) =>
                m.role === "interviewer" ? (
                  <div key={i} className="animate-rise flex gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent font-serif text-sm font-black text-ink">
                      面
                    </span>
                    <div className="max-w-[85%] rounded-2xl rounded-tl-sm border border-line bg-panel px-5 py-4">
                      <div className="mb-1 text-xs text-stone-500">面試官</div>
                      <p className="whitespace-pre-wrap leading-relaxed text-stone-100">{m.content}</p>
                    </div>
                  </div>
                ) : (
                  <div key={i} className="animate-rise flex justify-end">
                    <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-stone-100 px-5 py-4 text-ink">
                      <div className="mb-1 text-xs text-stone-500">你</div>
                      <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
                    </div>
                  </div>
                ),
              )}

              {loading && (
                <div className="flex gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent font-serif text-sm font-black text-ink">
                    面
                  </span>
                  <div className="flex items-center gap-3 rounded-2xl rounded-tl-sm border border-line bg-panel px-5 py-4 text-sm text-stone-400">
                    <span className="flex gap-1">
                      {[0, 1, 2].map((d) => (
                        <span
                          key={d}
                          className="typing-dot h-1.5 w-1.5 rounded-full bg-accent"
                          style={{ animationDelay: `${d * 0.2}s` }}
                        />
                      ))}
                    </span>
                    {questionNumber >= totalQuestions ? "面試官正在撰寫評估報告…" : "面試官思考中…"}
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {error && (
              <div className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-5 py-4 text-sm text-rose-200">
                <span>{error}</span>
                <div className="flex shrink-0 gap-2">
                  {keyProblem && (
                    <button
                      onClick={openApiKeySettings}
                      className="rounded-full border border-rose-400/40 px-4 py-1.5 font-medium transition hover:bg-rose-400/10"
                    >
                      前往設定
                    </button>
                  )}
                  {pendingHistory && (
                    <button
                      onClick={() => callInterview(pendingHistory)}
                      className="rounded-full border border-rose-400/40 px-4 py-1.5 font-medium transition hover:bg-rose-400/10"
                    >
                      重試
                    </button>
                  )}
                </div>
              </div>
            )}

            {!loading && !error && history.at(-1)?.role === "interviewer" && (
              <div className="sticky bottom-4 mt-8 rounded-2xl border border-line bg-panel/95 p-4 shadow-2xl shadow-black/50 backdrop-blur">
                <textarea
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) submitAnswer();
                  }}
                  placeholder="輸入你的回答…"
                  rows={4}
                  maxLength={4000}
                  autoFocus
                  className={fieldClass}
                />
                <div className="mt-3 flex items-center justify-between gap-4">
                  <span className="text-xs text-stone-600">Ctrl + Enter 送出</span>
                  <button onClick={submitAnswer} disabled={!answer.trim()} className={primaryButton}>
                    送出回答
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {stage === "result" && evaluation && (
          <EvaluationView evaluation={evaluation} onRestart={restart} />
        )}
      </div>
    </main>
  );
}

function EvaluationView({
  evaluation,
  onRestart,
}: {
  evaluation: Evaluation;
  onRestart: () => void;
}) {
  return (
    <section className="animate-rise flex flex-col gap-10">
      <div>
        <h1 className="font-serif text-4xl font-black text-stone-50">面試結束，辛苦了</h1>
        <p className="mt-3 text-stone-400">以下是面試官對你這場表現的完整評估。</p>
      </div>

      <div>
        <ReportCard overallScore={evaluation.overallScore} dimensions={evaluation.dimensions} />
        <div className="mt-4 rounded-2xl border border-line bg-panel/60 p-6">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">總評</div>
          <p className="mt-2 whitespace-pre-wrap leading-relaxed text-stone-200">{evaluation.summary}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <ListCard title="你的優點" items={evaluation.strengths} dot="bg-emerald-400" />
        <ListCard title="改進建議" items={evaluation.improvements} dot="bg-accent" />
      </div>

      <div>
        <h2 className="font-serif text-2xl font-bold text-stone-50">逐題回饋</h2>
        <div className="mt-5 flex flex-col gap-4">
          {evaluation.perQuestion.map((q, i) => (
            <article key={i} className="rounded-2xl border border-line bg-panel p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="font-medium leading-relaxed text-stone-100">
                  <span className="mr-2 font-mono text-accent">Q{i + 1}</span>
                  {q.question}
                </div>
                <div className={`shrink-0 font-mono text-sm font-semibold ${scoreTone(q.score * 10).text}`}>
                  {q.score} / 10
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-stone-400">
                {q.feedback}
              </p>
              <div className="mt-4 rounded-xl border border-accent/30 bg-accent/[0.07] p-4">
                <div className="text-xs font-semibold text-accent">參考回答</div>
                <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-stone-200">
                  {q.betterAnswer}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="flex justify-center pt-2">
        <button onClick={onRestart} className={primaryButton}>
          再練一場 →
        </button>
      </div>
    </section>
  );
}

function ListCard({ title, items, dot }: { title: string; items: string[]; dot: string }) {
  return (
    <div className="rounded-2xl border border-line bg-panel p-6">
      <h3 className="font-semibold text-stone-100">{title}</h3>
      <ul className="mt-4 space-y-3 text-sm">
        {items.map((s, i) => (
          <li key={i} className="flex gap-3 leading-relaxed text-stone-300">
            <span className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}
