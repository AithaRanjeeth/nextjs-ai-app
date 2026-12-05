import { streamText, UIMessage, convertToModelMessages } from "ai";
import { registry } from "./models";

export async function POST(req: Request) {
  try {
    const { messages }: { messages: UIMessage[] } = await req.json();

    const result = streamText({
      model: registry.languageModel("google:fast"),
      messages: await convertToModelMessages(messages),
    });
    result.usage.then((usage) => console.log(usage));

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("error streaming", error);
    return new Response("Failed to stream chat completion", { status: 500 });
  }
}
