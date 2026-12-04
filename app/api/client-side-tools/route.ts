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
import ImageKit from "imagekit";

const uploadImage = async (image: string) => {
  const imagekit = new ImageKit({
    urlEndpoint: process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT as string,
    publicKey: process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY as string,
    privateKey: process.env.IMAGEKIT_PRIVATE_KEY as string,
  })

  const response = await imagekit.upload({
    file: image,
    fileName: "generated_image.jpg",
  })

  return response.url;
}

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
      const imageUrl = await uploadImage(image.base64)
      return imageUrl;
    },
    // toModelOutput: () => {
    //   // Returning base64 image will exceed the context window of the model. Return a placeholder text instead.
    //   return {
    //     type: "content",
    //     value: [
    //       {
    //         type: "text",
    //         text: "generated image in base64",
    //       },
    //     ],
    //   };
    // },
  }),
  changeBackground: tool({
    description: "Replace image background with AI-generated scenes based on text prompt",
    inputSchema: z.object({
      imageUrl: z.string().describe("URL of the uploaded image"),
      backgroundPrompt: z.string().describe("Text prompt to generate new background"),
    }),
    outputSchema: z.string().describe("The transformed image URL"),
  }),
  removeBackground: tool({
    description: "Remove the background of an image",
    inputSchema: z.object({
      imageUrl: z.string().describe("URL of the uploaded image"),
      backgroundPrompt: z.string().describe("Text prompt to generate new background"),
    }),
    outputSchema: z.string().describe("The transformed image URL"),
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
      stopWhen: stepCountIs(Object.keys(tools).length + 1),
    });
    result.usage.then((usage) => console.log(usage));

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("error streaming", error);
    return new Response("Failed to stream chat completion", { status: 500 });
  }
}
