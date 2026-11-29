import { google } from "@ai-sdk/google";
import { transcribe } from "ai";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const audioFile = formData.get("audio") as File;

    if (!audioFile) {
      return Response.json({ error: "Audio is required" }, { status: 400 });
    }

    const arrayBuffer = await audioFile.arrayBuffer();
    const audio = new Uint8Array(arrayBuffer);

    const transcript = await transcribe({
      model: google.transcription("gemini-3.5-transcribe"),
      audio,
    });

    return Response.json(transcript);
  } catch (error) {
    console.error("Error transcribing audio:", error);
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to transcribe audio",
      },
      { status: 500 }
    );
  }
}
