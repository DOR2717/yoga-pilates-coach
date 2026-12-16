// MOVEMENT STUDIO 가상 AI 상담: DB(상품·FAQ·글)만 근거로 답한다. 로그인 불필요(익명 키), 사용량 제한 있음.
import { createClient } from "npm:@supabase/supabase-js@2";
const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const MODEL = "gemini-3.5-flash-lite";
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown) => Response.json(b, { headers: CORS });
async function sha(s: string) { const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s + "ypc")); return [...new Uint8Array(d)].slice(0, 8).map((x) => x.toString(16).padStart(2, "0")).join(""); }

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const body = await req.json();
    const q = String(body?.q ?? "").trim().slice(0, 300);
    if (!q) return json({ reply: "궁금한 점을 적어 주세요." });
    // 무료 한도 보호: IP당 하루 12회, 전체 하루 150회
    const ip = await sha((req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "na");
    const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
    const [{ count: mine }, { count: all }] = await Promise.all([
      db.from("ypc_inquiries").select("id", { count: "exact", head: true }).eq("ip_hash", ip).gte("created_at", since),
      db.from("ypc_inquiries").select("id", { count: "exact", head: true }).gte("created_at", since),
    ]);
    if ((mine ?? 0) >= 12 || (all ?? 0) >= 150) return json({ reply: "오늘 AI 상담 이용이 많아 잠시 쉬고 있어요. 아래 문의 보내기를 이용해 주세요." });
    const [{ data: prods }, { data: faq }, { data: posts }] = await Promise.all([
      db.from("ypc_products").select("name,category,price,stock,descr").eq("active", true),
      db.from("ypc_faq").select("question,answer"),
      db.from("ypc_posts").select("title,summary,slug").eq("active", true),
    ]);
    const ctx = `[스튜디오 FAQ]\n${(faq ?? []).map((f) => `- ${f.question} → ${f.answer}`).join("\n")}\n[스토어 상품(가상 판매)]\n${(prods ?? []).map((p) => `- ${p.name}(${p.category}) ${p.price}원, 재고 ${p.stock}개, ${p.descr}`).join("\n")}\n[블로그 글]\n${(posts ?? []).map((p) => `- ${p.title}: ${p.summary}`).join("\n")}`;
    const sys = `너는 가상 요가·필라테스 스튜디오 'MOVEMENT STUDIO'의 친절한 AI 상담원이야. 아래 자료에 있는 내용만 근거로 한국어로 3문장 이내로 답해. 자료에 없거나 개인 일정·결제·건강 상담은 지어내지 말고 "담당자가 확인 후 연락드릴게요. 아래 문의 보내기에 연락처를 남겨 주세요."라고 안내해. 질병·통증 진단이나 치료 조언은 하지 말고 전문가 상담을 권해. 이 스토어는 가상 판매이고 실제 결제가 없다는 점을 필요하면 알려 줘.\n${ctx}`;
    const call = () => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": Deno.env.get("GEMINI_API_KEY")! },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents: [{ role: "user", parts: [{ text: q }] }], generationConfig: { maxOutputTokens: 2500 } }),
    });
    let r = await call();
    for (let i = 0; i < 2 && (r.status === 429 || r.status >= 500); i++) { await new Promise((x) => setTimeout(x, 1200 * (i + 1))); r = await call(); }
    if (!r.ok) throw new Error(String(r.status));
    const o = await r.json();
    const answer = String((o.candidates?.[0]?.content?.parts ?? []).map((x: { text?: string }) => x.text ?? "").join("")).trim() || "담당자가 확인 후 연락드릴게요. 아래 문의 보내기에 연락처를 남겨 주세요.";
    const handoff = /담당자가 확인/.test(answer);
    await db.from("ypc_inquiries").insert({ question: q, answer, status: handoff ? "담당자확인필요" : "자동답변", ip_hash: ip });
    return json({ reply: answer, handoff });
  } catch (e) {
    console.error(e);
    return json({ reply: "지금 상담 연결이 불안정해요. 잠시 뒤에 다시 시도하거나 아래 문의 보내기를 이용해 주세요." });
  }
});
