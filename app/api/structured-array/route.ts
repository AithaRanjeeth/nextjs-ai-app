import { google } from "@ai-sdk/google";
import { streamObject } from "ai";
import { pokemonSchema } from "./pokemon-schema";

export async function POST(req: Request) {
  try {
    const { type } = await req.json();

    const result = streamObject({
      model: google("gemini-3.5-flash-lite"),
      output: "array",
      schema: pokemonSchema,
      prompt: `Generate a list of ${type} type pokemon, with their abilities`,
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error("error streaming", error);
    return new Response("Failed to stream chat completion", { status: 500 });
  }
}