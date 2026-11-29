import { google } from "@ai-sdk/google";
import { generateSpeech } from "ai";

export async function POST(req: Request) {
  try {
    const { text } = await req.json();

    const { audio } = await generateSpeech({
      model: google.speech("gemini-2.5-flash-preview-tts"),
      text,
    });

    return new Response(Buffer.from(audio.uint8Array), {
      headers: {
        "Content-Type": audio.mediaType || "audio/wav",
      },
    });
  } catch (error) {
    console.error("Error generating speech:", error);
    return Response.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to generate speech",
      },
      { status: 500 }
    );
  }
}
