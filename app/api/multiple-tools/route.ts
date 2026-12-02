import { google } from "@ai-sdk/google";
import { streamText, UIMessage, InferUITools, convertToModelMessages, tool, UIDataTypes, stepCountIs } from "ai";
import { z } from "zod";

const tools = {
  getLocation: tool({
    description: "Get the location of a user",
    inputSchema: z.object({
      name: z.string().describe("The name of a user")
    }),
    execute: async ({ name }) => {
      const normalizedName = name.toLowerCase();
      if (normalizedName === "bruce wayne") {
        return "Gotham City";
      }
      if (normalizedName === "clark kent") {
        return "Metropolis";
      }
      return "Unknown";
    },
  }),
  getWeather: tool({
    description: "Get the weather for a location",
    inputSchema: z.object({
      city: z.string().describe("The city to get the weather for"),
    }),
    execute: async ({ city }) => {
      const normalizedCity = city.toLowerCase();
      if (normalizedCity === "error city") {
        throw new Error("Weather service unavailable");
      }
      if (normalizedCity === "gotham city") {
        return "70F and cloudy";
      } else if (normalizedCity === "metropolis") {
        return "80F and sunny";
      } else {
        return "Unknown";
      }
    },
  }),
}

export type ChatTools = InferUITools<typeof tools>
export type ChatMessage = UIMessage<never, UIDataTypes, ChatTools>

export async function POST(req: Request) {
  try {
    const { messages }: { messages: ChatMessage[] } = await req.json();

    const result = streamText({
      model: google("gemini-3.5-flash-lite"),
      messages: await convertToModelMessages(messages),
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
