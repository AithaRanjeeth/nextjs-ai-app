import { google } from "@ai-sdk/google";
import { streamText, UIMessage, convertToModelMessages } from "ai";

export async function POST(req: Request) {
  try {
    const { messages }: { messages: UIMessage[] } = await req.json();

    const result = streamText({
      model: google("gemini-3.5-flash-lite"),
      instructions:
        "You are a helpful coding assistant. Keep response under 3 sentences and focus on practical examples",
      messages: await convertToModelMessages(messages),
    });
    result.usage.then((usage) => console.log(usage));

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("error streaming", error);
    return new Response("Failed to stream chat completion", { status: 500 });
  }
}
