import { google } from "@ai-sdk/google";
import { embed, embedMany } from "ai";

export async function POST(req: Request) {
  const body = await req.json();

  if (Array.isArray(body.texts)) {
    const { values, embeddings, usage } = await embedMany({
      model: google.embeddingModel("gemini-embedding-2-preview"),
      values: body.texts,
      maxParallelCalls: 5,
    });

  return Response.json({
    values,
    embeddings,
    usage,
    count: embeddings.length,
    dimensopns: embeddings[0].length,
  })
  }

  const { value, embedding, usage} = await embed({
    model: google.embeddingModel("gemini-embedding-2-preview"),
    value: body.text,
  });

  return Response.json({
    value,
    embedding,
    usage,
    dimensions: embedding.length,
  })
}
