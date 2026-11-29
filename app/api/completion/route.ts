import { generateText } from "ai";
import { google } from "@ai-sdk/google";

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();
    const { text } = await generateText({
      model: google("gemini-3.5-flash-lite"),
      prompt,
    });

    return Response.json({ text });
  } catch (error) {
    console.error("Error generating", error);
    return Response.json({ error: "Failed to generate text" }, {
      status: 500,
    });
  }
}
