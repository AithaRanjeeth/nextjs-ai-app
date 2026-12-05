import { google } from "@ai-sdk/google";
import { cosineSimilarity, embed, embedMany } from "ai";

export async function POST(req: Request) {
  const { query } = await req.json();

  if (typeof query !== "string" || !query.trim()) {
    return Response.json(
      { error: "Request body must include a non-empty 'query' string." },
      { status: 400 }
    );
  }

  const {embeddings: movieEmbeddings} = await embedMany({
    model: google.embeddingModel("gemini-embedding-2-preview"),
    values: movies.map(movie => movie.description),
  });

  const { embedding: queryEmbedding} = await embed({
    model: google.embeddingModel("gemini-embedding-2-preview"),
    value: query.trim(),
  })

  const moviesWithScores = movies.map((movie, index) => {
    const similarity = cosineSimilarity(queryEmbedding, movieEmbeddings[index]);

    return {
      ...movie,
      similarity,
    }
  })

  moviesWithScores.sort((a, b) => b.similarity - a.similarity);

  const threshold = 0.4;
  const relevantResults = moviesWithScores.filter( movie => movie.similarity > threshold);

  const topResults = relevantResults.slice(0, 3);

  return Response.json({ results: topResults })
}

const movies = [
  {
    id: 1,
    title: "The Matrix",
    description:
      "A hacker discovers that reality is a simulation and joins a rebellion against the machines controlling humanity.",
  },
  {
    id: 2,
    title: "Inception",
    description:
      "A skilled thief who steals corporate secrets through dream-sharing technology is given the task of planting an idea into a target's subconscious.",
  },
  {
    id: 3,
    title: "Interstellar",
    description:
      "A team of astronauts travels through a wormhole in space in an attempt to ensure humanity's survival as Earth becomes uninhabitable.",
  },
  {
    id: 4,
    title: "The Shawshank Redemption",
    description:
      "Two imprisoned men bond over a number of years, finding solace and eventual redemption through acts of common decency.",
  },
  {
    id: 5,
    title: "The Dark Knight",
    description:
      "Batman faces his greatest psychological and physical test when a chaotic criminal mastermind known as the Joker wreaks havoc on Gotham City.",
  },
  {
    id: 6,
    title: "Spirited Away",
    description:
      "A young girl wanders into a magical world of spirits and must find the courage to free herself and rescue her parents who have been turned into pigs.",
  },
  {
    id: 7,
    title: "Parasite",
    description:
      "A struggling working-class family schemes to become employed by a wealthy household by infiltrating their lives under false pretenses.",
  },
  {
    id: 8,
    title: "Jurassic Park",
    description:
      "A billionaire invites scientists to tour a remote island theme park populated by genetically engineered dinosaurs, which soon break free.",
  },
  {
    id: 9,
    title: "The Godfather",
    description:
      "The aging patriarch of an organized crime dynasty transfers control of his clandestine empire to his reluctant youngest son.",
  },
  {
    id: 10,
    title: "Finding Nemo",
    description:
      "After his son is captured in the Great Barrier Reef, a timid clownfish embarks on a perilous journey across the ocean to bring him home.",
  },
];
