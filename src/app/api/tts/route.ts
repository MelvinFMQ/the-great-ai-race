import { NextRequest, NextResponse } from "next/server";
import { GEMINI_TTS_MODEL, getGeminiClient } from "@/lib/gemini";

export const runtime = "nodejs";

function pcm16ToWav(pcmBuffer: Buffer, sampleRate = 24000, channels = 1): Buffer {
  const byteRate = sampleRate * channels * 2;
  const blockAlign = channels * 2;
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(16, 34); // bits per sample
  header.write("data", 36);
  header.writeUInt32LE(pcmBuffer.length, 40);
  return Buffer.concat([header, pcmBuffer]);
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { text?: string; voiceName?: string };
    const text = (body.text || "").trim().slice(0, 360);
    if (!text) {
      return NextResponse.json({ error: "Missing text" }, { status: 400 });
    }

    const ai = getGeminiClient();
    if (!ai) {
      return NextResponse.json({ fallbackToBrowserSpeech: true });
    }

    const voiceName = body.voiceName || "Kore";

    const response = await ai.models.generateContent({
      model: GEMINI_TTS_MODEL,
      contents: [{ parts: [{ text: `Speak this line expressively, naturally, and briskly in character: ${text}` }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName },
          },
        },
      },
    });

    const audioPart = response.candidates?.[0]?.content?.parts?.find(
      (p) => p.inlineData?.data
    );
    if (!audioPart?.inlineData?.data) {
      return NextResponse.json({ fallbackToBrowserSpeech: true });
    }

    const mimeType = audioPart.inlineData.mimeType || "audio/L16;rate=24000";
    const rawBuf = Buffer.from(audioPart.inlineData.data, "base64");

    let outBuf: Buffer = rawBuf;
    let outMime = mimeType;
    if (mimeType.toLowerCase().includes("l16") || mimeType.toLowerCase().includes("pcm")) {
      const rateMatch = mimeType.match(/rate=(\d+)/i);
      const rate = rateMatch ? Number(rateMatch[1]) : 24000;
      outBuf = pcm16ToWav(rawBuf, rate, 1);
      outMime = "audio/wav";
    }

    return NextResponse.json({
      audioBase64: outBuf.toString("base64"),
      mimeType: outMime,
      fallbackToBrowserSpeech: false,
    });
  } catch (err) {
    console.error("[tts] fallback:", err);
    return NextResponse.json({ fallbackToBrowserSpeech: true });
  }
}
