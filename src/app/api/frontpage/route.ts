import { NextRequest, NextResponse } from "next/server";
import {
  extractJsonObject,
  GEMINI_IMAGE_MODEL,
  GEMINI_TEXT_MODEL,
  getGeminiClient,
} from "@/lib/gemini";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      headline?: string;
      summary?: string;
      monthLabel?: string;
      turnEvents?: string[];
    };
    const headline = (body.headline || "TECH TITANS RACE TO 2035").slice(0, 120);
    const summary = (body.summary || "").slice(0, 260);
    const monthLabel = (body.monthLabel || "2026").slice(0, 40);
    const turnEvents = Array.isArray(body.turnEvents)
      ? body.turnEvents.slice(0, 6)
      : [];

    const ai = getGeminiClient();
    if (!ai) {
      return NextResponse.json({ imageDataUrl: null });
    }

    // 1. Live Gemini 3.5 Flash Lite newspaper editor summarizing what ALL players did
    let generatedHeadline: string | undefined;
    let generatedBody: string | undefined;
    if (turnEvents.length > 0) {
      try {
        const newsPrompt = `You are the witty front-page editor of "The Daily Prompt" covering the Great AI Race in ${monthLabel}.
Summarize what the AI leaders just did this month in 1 punchy ALL-CAPS newspaper headline (max 9 words) and 2 crisp, satirical sentences covering the biggest moves and any AI 2027 or Paperclip Maximizer tension.
STRICT ZERO-ACRONYM RULE: Never use DC, PF, HR, VCs, CN, US, EU, SEA.
Events this month:
${turnEvents.map((e, i) => `${i + 1}. ${e}`).join("\n")}

Return ONLY valid JSON:
{ "headline": "SHORT ALL-CAPS HEADLINE", "body": "2 punchy sentences summarizing the players' moves." }`;

        const textRes = await ai.models.generateContent({
          model: GEMINI_TEXT_MODEL,
          contents: newsPrompt,
          config: {
            temperature: 0.6,
            responseMimeType: "application/json",
          },
        });
        const parsed = extractJsonObject<{ headline?: string; body?: string }>(
          textRes.text || ""
        );
        if (parsed?.headline) generatedHeadline = parsed.headline.slice(0, 96);
        if (parsed?.body) generatedBody = parsed.body.slice(0, 280);
      } catch {
        // Keep simulation headline/body
      }
    }

    // 2. Optional editorial cartoon image if preview image model is enabled on key
    let imageDataUrl: string | null = null;
    try {
      const prompt = `Minimalist bold flat-vector illustration (like a clean modern tech magazine icon or simple 16-bit retro graphic) with ONLY 1-2 simple large focal objects on a clean solid dark-navy or warm-cream background. Thick clean lines, flat colors, zero clutter, zero tiny details, STRICTLY NO TEXT, NO WORDS, NO LABELS, NO SPEECH BUBBLES. Theme: "${generatedHeadline || headline}".`;
      const response = await ai.models.generateContent({
        model: GEMINI_IMAGE_MODEL,
        contents: prompt,
        config: {
          responseModalities: ["IMAGE", "TEXT"],
        },
      });
      const imgPart = response.candidates?.[0]?.content?.parts?.find(
        (p) => p.inlineData?.data && p.inlineData.mimeType?.startsWith("image/")
      );
      if (imgPart?.inlineData?.data) {
        const mime = imgPart.inlineData.mimeType || "image/png";
        imageDataUrl = `data:${mime};base64,${imgPart.inlineData.data}`;
      }
    } catch {
      imageDataUrl = null;
    }

    return NextResponse.json({
      headline: generatedHeadline || null,
      body: generatedBody || null,
      imageDataUrl,
      poweredByGemini: Boolean(generatedHeadline || imageDataUrl),
    });
  } catch (err) {
    console.error("[frontpage] fallback:", err);
    return NextResponse.json({ imageDataUrl: null });
  }
}
