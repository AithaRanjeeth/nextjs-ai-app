import { google } from "@ai-sdk/google";
import {
  streamText,
  UIMessage,
  InferUITools,
  UIDataTypes,
  convertToModelMessages,
  tool,
  stepCountIs,
  generateImage,
} from "ai";
import { z } from "zod";

const tools = {
  generateImage: tool({
    description: "Generate an image from a prompt",
    inputSchema: z.object({
      prompt: z.string().describe("The prompt to generate an image for"),
    }),
    execute: async ({ prompt }) => {
      const { image } = await generateImage({
        model: google.image("gemini-2.5-flash-image"),
        prompt,
        aspectRatio: "1:1",
      });
      return image.base64;
    },
    toModelOutput: () => {
      // Returning base64 image will exceed the context window of the model. Return a placeholder text instead.
      return {
        type: "content",
        value: [
          {
            type: "text",
            text: "generated image in base64",
          },
        ],
      };
    },
  }),
};

export type ChatTools = InferUITools<typeof tools>;
export type ChatMessage = UIMessage<never, UIDataTypes, ChatTools>;

export async function POST(req: Request) {
  try {
    const { messages }: { messages: ChatMessage[] } = await req.json();

    const result = streamText({
      model: google("gemini-3.5-flash-lite"),
      messages: await convertToModelMessages(messages, { tools }),
      tools,
      stopWhen: stepCountIs(2),
    });
    result.usage.then((usage) => console.log(usage));

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("error streaming", error);
    return new Response("Failed to stream chat completion", { status: 500 });
  }
}
