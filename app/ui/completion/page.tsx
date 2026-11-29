"use client";

import { useState } from "react";

export default function Completion() {
  const [prompt, setPrompt] = useState("");
  const [completion, setCompletion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const complete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt) return;
    setIsLoading(true);
    setPrompt("");
    setError("");
    try {
      const res = await fetch("/api/completion", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "something went wrong");
      }
      setCompletion(data.text);
    } catch (error) {
      setError(error instanceof Error ? error.message : "something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col w-full max-w-md py-24 mx-auto stretch">
      {error && <p className="text-red-500">{error}</p>}
      {isLoading ? (
        <p>Loading...</p>
      ) : completion ? (
        <p className="whitespace-pre-wrap">{completion}</p>
      ) : null}
      <form
        className="fixed bottom-0 w-full max-w-md mx-auto left-0 right-0 p-4 bg-black border-t border-zinc-800"
        onSubmit={complete}
      >
        <div className="flex gap-2">
          <input
            className="flex-1 bg-zinc-800 text-white placeholder-zinc-400 p-2 border border-zinc-700 rounded shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="How can i help you"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <button
            type="submit"
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors"
            disabled={isLoading}
          >
            send
          </button>
        </div>
      </form>
    </div>
  );
}
