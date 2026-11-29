"use client";

import { useCompletion } from "@ai-sdk/react";

export default function StreamPage() {
  const {
    input,
    setInput,
    handleInputChange,
    handleSubmit,
    completion,
    isLoading,
    error,
    stop,
  } = useCompletion({
    api: "/api/stream",
  });
  return (
    <div>
      {error && <p className="text-red-500">{error.message}</p>}
      {isLoading && !completion && <p>Loading...</p>}
      {completion && <div className="whitespace-pre-wrap">{completion}</div>}
      <form
        className="fixed bottom-0 w-full max-w-md mx-auto left-0 right-0 p-4 bg-black border-t border-zinc-800"
        onSubmit={(e) => {
          e.preventDefault();
          setInput("");
          handleSubmit();
        }}
      >
        <div className="flex gap-2">
          <input
            className="flex-1 bg-zinc-800 text-white placeholder-zinc-400 p-2 border border-zinc-700 rounded shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="How can i help you"
            value={input}
            onChange={handleInputChange}
          />
          {isLoading ? (
            <button
              type="button"
              className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition-colors"
              onClick={stop}
            >
              Stop
            </button>
          ) : (
            <button
              type="submit"
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors"
              disabled={isLoading}
            >
              send
            </button>
          )}
        </div>
      </form>{" "}
    </div>
  );
}
