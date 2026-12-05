import { NextRequest, NextResponse } from "next/server";
import {
  extractJsonObject,
  GEMINI_TEXT_MODEL,
  getGeminiClient,
} from "@/lib/gemini";

export const runtime = "nodejs";

export type DetectedGesture = "thumbs_up" | "peace" | "thumbs_down" | "none";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { imageBase64?: string };
    if (!body.imageBase64) {
      return NextResponse.json({ gesture: "none" as DetectedGesture });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return NextResponse.json({ gesture: "none" as DetectedGesture });
    }

    const res = await ai.models.generateContent({
      model: GEMINI_TEXT_MODEL,
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `Look at this webcam frame and detect if the person is clearly holding up a hand gesture:
- "thumbs_up": clearly showing a thumbs-up sign
- "peace": clearly showing a peace / V sign with two fingers
- "thumbs_down": clearly showing a thumbs-down sign
- "none": no clear hand gesture visible

Return ONLY valid JSON:
{ "gesture": "thumbs_up" | "peace" | "thumbs_down" | "none" }`,
            },
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: body.imageBase64,
              },
            },
          ],
        },
      ],
      config: {
        temperature: 0.1,
        responseMimeType: "application/json",
      },
    });

    const parsed = extractJsonObject<{ gesture?: DetectedGesture }>(
      res.text || ""
    );
    const g = parsed?.gesture;
    const valid: DetectedGesture =
      g === "thumbs_up" || g === "peace" || g === "thumbs_down" ? g : "none";

    return NextResponse.json({ gesture: valid, poweredByGemini: true });
  } catch (err) {
    console.error("[gesture] error:", err);
    return NextResponse.json({ gesture: "none" as DetectedGesture });
  }
}
