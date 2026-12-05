import { NextResponse } from "next/server";

type ReqBody = {
  model?: string;
  messages: { role: string; content: string }[];
};

export async function POST(req: Request) {
  try {
    const body: ReqBody = await req.json();

    const model = body.model || "openai/gpt-oss-20b:free";

    const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || process.env.NEXT_PUBLIC_OPENROUTER_API_KEY || "";

    if (!OPENROUTER_API_KEY) {
      return NextResponse.json({ error: "OpenRouter API key is not configured" }, { status: 500 });
    }

    const payload = {
      model,
      messages: body.messages.map((m) => ({ role: m.role, content: m.content })),
    };

    const resp = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
      },
      body: JSON.stringify(payload),
    });

    if (!resp.ok) {
      const errText = await resp.text();
      return NextResponse.json({ error: errText }, { status: resp.status });
    }

    const data = await resp.json();

    // Try to extract text from common response shapes
    let text = "";
    try {
      if (data?.choices && data.choices.length > 0) {
        const choice = data.choices[0];
        if (choice?.message?.content) {
          text = typeof choice.message.content === "string" ? choice.message.content : JSON.stringify(choice.message.content);
        } else if (choice?.message) {
          text = JSON.stringify(choice.message);
        } else if (choice?.text) {
          text = choice.text;
        }
      } else if (data?.output && data.output.length > 0) {
        // some routers return output array
        const out = data.output[0];
        text = out?.content?.[0]?.text || out?.text || JSON.stringify(out);
      } else if (data?.message) {
        text = typeof data.message === "string" ? data.message : JSON.stringify(data.message);
      } else {
        text = JSON.stringify(data);
      }
    } catch (e) {
      text = JSON.stringify(data);
    }

    return NextResponse.json({ text, raw: data });
  } catch (err: any) {
    console.error("/api/openrouter error", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
