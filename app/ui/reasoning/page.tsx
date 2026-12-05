"use client";

import { useChat } from "@ai-sdk/react";
import { useState } from "react";
import { DefaultChatTransport } from "ai";

function ReasoningBlock({
  text,
  isStreaming,
}: {
  text: string;
  isStreaming: boolean;
}) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="mb-2 rounded-md border border-zinc-700/80 bg-zinc-900/70">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between px-2.5 py-1.5 text-left text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
      >
        <span className={isStreaming ? "animate-pulse text-amber-400" : ""}>
          {isStreaming ? "Thinking..." : "Reasoning"}
        </span>
        <span className="text-[10px]">{isOpen ? "Hide" : "Show"}</span>
      </button>
      {isOpen && text && (
        <div className="border-t border-zinc-800 px-2.5 py-2 whitespace-pre-wrap text-xs leading-relaxed text-zinc-400 italic">
          {text}
        </div>
      )}
    </div>
  );
}

export default function ReasoningChatPage() {
  const [input, setInput] = useState("");

  const { messages, sendMessage, status, error, stop } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/reasoning",
    }),
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendMessage({ text: input });
    setInput("");
  };

  return (
    <div className="flex flex-col w-full max-w-md py-12 pb-28 mx-auto px-4 gap-4">
      {messages.map((message) => (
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
              case "reasoning":
                return (
                  <ReasoningBlock
                    key={`${message.id}-reasoning-${index}`}
                    text={part.text}
                    isStreaming={part.state === "streaming"}
                  />
                );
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
        </div>
      ))}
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
