import { google } from "@ai-sdk/google";
import { generateObject } from "ai";

export async function POST(req: Request) {
    try {
    const { text } = await req.json();

    const result = generateObject({
      model: google("gemini-3.5-flash-lite"),
      output: "enum",
      enum: ["positive", "negative","neutral"],
      prompt: `Classify the sentiment in this text ${text}`,
    });

    return (await result).toJsonResponse(); 

  } catch (error) {
    console.error("error streaming", error);
    return new Response("Failed to stream chat completion", { status: 500 });
  }
}