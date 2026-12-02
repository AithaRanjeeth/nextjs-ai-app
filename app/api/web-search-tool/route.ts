import { google } from "@ai-sdk/google";
import {
  streamText,
  UIMessage,
  InferUITools,
  convertToModelMessages,
  UIDataTypes,
} from "ai";

const tools = {
  google_search: google.tools.googleSearch({}),
};

export type ChatTools = InferUITools<typeof tools>;
export type ChatMessage = UIMessage<never, UIDataTypes, ChatTools>;

export async function POST(req: Request) {
  try {
    const { messages }: { messages: ChatMessage[] } = await req.json();

    const result = streamText({
      model: google("gemini-2.5-flash"),
      messages: await convertToModelMessages(messages),
      tools,
    });

    result.usage.then((usage) => console.log(usage));

    return result.toUIMessageStreamResponse({
      sendSources: true,
    });
  } catch (error) {
    console.error("error streaming", error);
    return new Response("Failed to stream chat completion", { status: 500 });
  }
}
