"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useState } from "react";
import type { ChatMessage } from "@/app/api/web-search-tool/route";

export default function WebSearchPage() {
  const [input, setInput] = useState("");

  const { messages, sendMessage, status, error, stop } = useChat<ChatMessage>({
    transport: new DefaultChatTransport({
      api: '/api/web-search-tool',
    })
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage({ text: input });
    setInput("");
  };

  return (
    <div className="flex flex-col w-full max-w-md py-12 pb-28 mx-auto px-4 gap-4">
      {messages.map((message) => {
        const sources = message.parts.filter(
          (part) => part.type === "source-url"
        );

        return (
          <div
            key={message.id}
            className={`flex flex-col p-3 rounded-lg ${message.role === "user"
              ? "bg-blue-600/20 border border-blue-500/30 self-end max-w-[85%]"
              : "bg-zinc-800/80 border border-zinc-700 self-start max-w-[85%]"
              }`}
          >
            <div className="text-xs font-semibold text-zinc-400 mb-1">
              {message.role === "user" ? "You" : "AI"}
            </div>
            {message.parts.map((part, index) => {
              switch (part.type) {
                case "text":
                  return (
                    <div
                      key={`${message.id}-${index}`}
                      className="whitespace-pre-wrap text-sm leading-relaxed"
                    >
                      {part.text}
                    </div>
                  );
                default:
                  return null;
              }
            })}
            {sources.length > 0 && (
              <div className="mt-3 pt-2 border-t border-zinc-700/80">
                <div className="text-xs font-semibold text-zinc-400 mb-1.5">
                  Sources ({sources.length})
                </div>
                <div className="flex flex-col gap-1">
                  {sources.map((source) => (
                    <a
                      key={source.sourceId}
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-400 hover:text-blue-300 underline truncate"
                      title={source.title || source.url}
                    >
                      {source.title || source.url}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
      })}
      {(status === "submitted" || status === "streaming") && (
        <p className="text-sm text-zinc-400 animate-pulse">Loading...</p>
      )}
      {error && <p className="text-red-500 text-sm">{error.message}</p>}
      <form
        className="fixed bottom-0 w-full max-w-md mx-auto left-0 right-0 p-4 bg-black border-t border-zinc-800"
        onSubmit={handleSubmit}
      >
        <div className="flex gap-2">
          <input
            className="flex-1 bg-zinc-800 text-white placeholder-zinc-400 p-2 border border-zinc-700 rounded shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="How can i help you"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          {status === "streaming" || status === "submitted" ? (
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
              disabled={status !== "ready"}
            >
              send
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
