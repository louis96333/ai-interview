import OpenAI from "openai";
import {
  API_KEY_HEADER,
  MAX_QUESTIONS,
  MIN_QUESTIONS,
  type Evaluation,
  type InterviewResponse,
  type Message,
} from "@/lib/interview";

const MODEL = "gpt-6.2-sol";
const MAX_JD_LENGTH = 8000;
const MAX_MESSAGE_LENGTH = 4000;

const MAX_API_KEY_LENGTH = 512;

const LANGUAGE_RULE =
  "請使用與職缺描述相同的語言進行面試；若職缺描述為中文，請使用繁體中文。";

const QUESTION_SCHEMA = {
  type: "object",
  properties: {
    question: { type: "string", description: "要問應徵者的下一個問題" },
  },
  required: ["question"],
  additionalProperties: false,
};

const DIMENSION_SCHEMA = {
  type: "object",
  properties: {
    score: { type: "integer", description: "0 到 100" },
    comment: { type: "string", description: "一到兩句具體評語" },
  },
  required: ["score", "comment"],
  additionalProperties: false,
};

const EVALUATION_SCHEMA = {
  type: "object",
  properties: {
    overallScore: { type: "integer", description: "整體分數 0 到 100" },
    summary: { type: "string", description: "整體表現總評" },
    dimensions: {
      type: "object",
      properties: {
        technicalDepth: { ...DIMENSION_SCHEMA, description: "技術深度" },
        communication: { ...DIMENSION_SCHEMA, description: "溝通與表達能力" },
        initiative: { ...DIMENSION_SCHEMA, description: "主動性和創意" },
      },
      required: ["technicalDepth", "communication", "initiative"],
      additionalProperties: false,
    },
    perQuestion: {
      type: "array",
      items: {
        type: "object",
        properties: {
          question: { type: "string" },
          score: { type: "integer", description: "該題分數 1 到 10" },
          feedback: { type: "string" },
          betterAnswer: { type: "string", description: "針對該題較好的回答示範" },
        },
        required: ["question", "score", "feedback", "betterAnswer"],
        additionalProperties: false,
      },
    },
    strengths: { type: "array", items: { type: "string" } },
    improvements: { type: "array", items: { type: "string" } },
  },
  required: ["overallScore", "summary", "dimensions", "perQuestion", "strengths", "improvements"],
  additionalProperties: false,
};

function badRequest(message: string) {
  return Response.json({ error: message }, { status: 400 });
}

/** 驗證對話紀錄：必須是「面試官、應徵者」交替，且以應徵者的回答結尾（或為空）。 */
function validateHistory(history: unknown, totalQuestions: number): Message[] | string {
  if (!Array.isArray(history)) return "history 必須是陣列";
  if (history.length > totalQuestions * 2) return "對話紀錄過長";
  if (history.length % 2 !== 0) return "請先回答目前的問題";

  const messages: Message[] = [];
  for (let i = 0; i < history.length; i++) {
    const m = history[i] as Partial<Message> | null;
    const expectedRole = i % 2 === 0 ? "interviewer" : "candidate";
    if (!m || m.role !== expectedRole || typeof m.content !== "string") {
      return "對話紀錄格式錯誤";
    }
    const content = m.content.trim();
    if (!content) return "回答不能是空白";
    if (content.length > MAX_MESSAGE_LENGTH) return "單則訊息過長";
    messages.push({ role: expectedRole, content });
  }
  return messages;
}

function formatTranscript(history: Message[]) {
  return history
    .map((m) => `${m.role === "interviewer" ? "面試官" : "應徵者"}：${m.content}`)
    .join("\n\n");
}

async function generateQuestion(
  client: OpenAI,
  jobDescription: string,
  history: Message[],
  totalQuestions: number,
) {
  const questionNumber = history.length / 2 + 1;
  const isFirst = questionNumber === 1;

  const instructions = [
    "你是一位專業、友善但嚴謹的面試官，正在依據下方職缺描述面試應徵者。",
    `整場面試共 ${totalQuestions} 題，現在要提出第 ${questionNumber} 題。`,
    isFirst
      ? "請提出第一題：與職缺核心能力相關的開場問題。"
      : "請根據應徵者上一題的回答決定：若回答含糊、缺少細節或有值得深挖之處，就針對該回答追問；否則就換一個職缺描述中尚未考察過的能力出新題。",
    "一次只問一個問題，簡潔清楚，不要附上評語、答案或編號。",
    LANGUAGE_RULE,
  ].join("\n");

  const input = [
    `【職缺描述】\n${jobDescription}`,
    history.length ? `【目前的面試紀錄】\n${formatTranscript(history)}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  const response = await client.responses.create({
    model: MODEL,
    instructions,
    input,
    text: {
      format: { type: "json_schema", name: "next_question", schema: QUESTION_SCHEMA, strict: true },
    },
  });

  const { question } = JSON.parse(response.output_text) as { question: string };
  return { question: question.trim(), questionNumber };
}

async function generateEvaluation(client: OpenAI, jobDescription: string, history: Message[]) {
  const instructions = [
    "你是一位資深面試官，面試已結束。請依據職缺描述，客觀評估應徵者在每一題的回答。",
    "評分標準：回答是否切題、是否有具體實例與細節、專業深度、表達的條理。",
    "perQuestion 依序對應每一題（question 填入原題目），每題 1–10 分並附具體回饋。",
    "betterAnswer 請針對該題寫出一段較好的回答示範：以第一人稱、可直接在面試中說出口的口吻，結構清楚（例如 STAR：情境、任務、行動、結果），盡量延續應徵者回答中提到的經驗並補足缺漏的細節與成果；不要捏造與應徵者回答明顯矛盾的事實，需要具體數字時可用「例如」示意。",
    "dimensions 依三個面向各給 0–100 分與一到兩句具體評語：technicalDepth（技術深度：專業知識與實務經驗的深度）、communication（溝通與表達能力：條理、清晰度、是否用實例與數據支撐）、initiative（主動性和創意：是否主動解決問題、提出想法、展現思考）。",
    "overallScore 為 0–100 的整體分數，應與三個面向的分數大致一致；strengths 列出 2–4 個優點；improvements 列出 2–4 個具體、可執行的改進建議。",
    "回答過短或敷衍時請如實給低分，不要灌水。",
    LANGUAGE_RULE,
  ].join("\n");

  const input = `【職缺描述】\n${jobDescription}\n\n【完整面試紀錄】\n${formatTranscript(history)}`;

  const response = await client.responses.create({
    model: MODEL,
    instructions,
    input,
    text: {
      format: { type: "json_schema", name: "evaluation", schema: EVALUATION_SCHEMA, strict: true },
    },
  });

  const evaluation = JSON.parse(response.output_text) as Evaluation;
  evaluation.overallScore = Math.min(100, Math.max(0, evaluation.overallScore));
  for (const d of Object.values(evaluation.dimensions)) {
    d.score = Math.min(100, Math.max(0, d.score));
  }
  for (const q of evaluation.perQuestion) q.score = Math.min(10, Math.max(1, q.score));
  return evaluation;
}

export async function POST(request: Request) {
  // BYOK：金鑰由使用者在瀏覽器設定，每次請求透過 header 帶上；伺服器不保存、不記錄
  const apiKey = request.headers.get(API_KEY_HEADER)?.trim() ?? "";
  if (!apiKey) {
    return Response.json(
      { error: "請先在「API Key 設定」中輸入你的 OpenAI API Key", code: "missing_api_key" },
      { status: 401 },
    );
  }
  if (apiKey.length > MAX_API_KEY_LENGTH || /\s/.test(apiKey)) {
    return Response.json(
      { error: "API Key 格式不正確，請重新設定", code: "invalid_api_key" },
      { status: 401 },
    );
  }

  let body: { jobDescription?: unknown; totalQuestions?: unknown; history?: unknown };
  try {
    body = await request.json();
  } catch {
    return badRequest("請求內容必須是 JSON");
  }

  const jobDescription =
    typeof body.jobDescription === "string" ? body.jobDescription.trim() : "";
  if (!jobDescription) return badRequest("請輸入職缺描述");
  if (jobDescription.length > MAX_JD_LENGTH) {
    return badRequest(`職缺描述請少於 ${MAX_JD_LENGTH} 字`);
  }

  const totalQuestions = body.totalQuestions;
  if (
    typeof totalQuestions !== "number" ||
    !Number.isInteger(totalQuestions) ||
    totalQuestions < MIN_QUESTIONS ||
    totalQuestions > MAX_QUESTIONS
  ) {
    return badRequest(`題數請設定為 ${MIN_QUESTIONS} 到 ${MAX_QUESTIONS} 之間的整數`);
  }

  const history = validateHistory(body.history ?? [], totalQuestions);
  if (typeof history === "string") return badRequest(history);

  const client = new OpenAI({ apiKey, maxRetries: 1 });

  try {
    const answered = history.length / 2;
    let result: InterviewResponse;

    if (answered >= totalQuestions) {
      result = { type: "evaluation", evaluation: await generateEvaluation(client, jobDescription, history) };
    } else {
      const { question, questionNumber } = await generateQuestion(
        client,
        jobDescription,
        history,
        totalQuestions,
      );
      result = { type: "question", question, questionNumber, totalQuestions };
    }

    return Response.json(result);
  } catch (err) {
    return openAIErrorResponse(err);
  }
}

/** 把 OpenAI 的錯誤轉成給使用者看得懂的訊息（只記錄狀態碼與訊息，不記錄金鑰） */
function openAIErrorResponse(err: unknown) {
  if (err instanceof OpenAI.APIError) {
    // 只記狀態碼與錯誤代碼：OpenAI 的錯誤訊息可能帶有部分金鑰
    console.error(`[/interview] OpenAI 錯誤 ${err.status ?? "-"} (${err.code ?? "no-code"})`);
    if (err.status === 401) {
      return Response.json(
        { error: "OpenAI 拒絕了這組 API Key，請確認金鑰是否正確或已被撤銷", code: "invalid_api_key" },
        { status: 401 },
      );
    }
    if (err.status === 403 || err.status === 404) {
      return Response.json(
        { error: `這組 API Key 無法使用 ${MODEL} 模型，請確認帳號權限`, code: "model_unavailable" },
        { status: 403 },
      );
    }
    if (err.status === 429) {
      return Response.json(
        { error: "這組 API Key 的額度不足或請求過於頻繁，請檢查 OpenAI 帳戶餘額後再試", code: "rate_limited" },
        { status: 429 },
      );
    }
  } else {
    console.error("[/interview] 產生內容失敗：", err instanceof Error ? err.message : err);
  }
  return Response.json({ error: "AI 面試官暫時無法回應，請稍後再試" }, { status: 502 });
}
