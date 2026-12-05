import { google } from "@ai-sdk/google";
import { streamText, convertToModelMessages } from "ai";
import { MyUIMessage } from "./types";

export async function POST(req: Request) {
  try {
    const { messages }: { messages: MyUIMessage[] } = await req.json();

    const result = streamText({
      model: google("gemini-3.5-flash-lite"),
      messages: await convertToModelMessages(messages),
    });
    result.usage.then((usage) => console.log(usage));

    return result.toUIMessageStreamResponse({
      messageMetadata: ({ part }) => {
        if (part.type === "start") {
          return {
            createdAt: Date.now()
          }
        }
        if (part.type === "finish") {
          console.log(part.totalUsage)
          return {
            totalTokens: part.totalUsage.totalTokens,
          }
        }
      }
    });
  } catch (error) {
    console.error("error streaming", error);
    return new Response("Failed to stream chat completion", { status: 500 });
  }
}
