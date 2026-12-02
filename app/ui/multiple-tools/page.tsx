"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useState } from "react";
import type { ChatMessage } from "@/app/api/multiple-tools/route";

export default function MultipleToolsChatPage() {
  const [input, setInput] = useState("");

  const { messages, sendMessage, status, error, stop } = useChat<ChatMessage>({
    transport: new DefaultChatTransport({
      api: '/api/multiple-tools',
    })
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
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
              case "text":
                return (
                  <div
                    key={`${message.id}-${index}`}
                    className="whitespace-pre-wrap text-sm leading-relaxed"
                  >
                    {part.text}
                  </div>
                );
              case "tool-getLocation":
                switch (part.state) {
                  case "input-streaming":
                    return (
                      <div
                        key={`${message.id}-getLocation-${index}`}
                        className="whitespacepraap text-map xs font-semibold italic text--400axed"
                      >
                        <div> Receiving location request...</div>
                      </div>)
                  case "input-available":
                    return (
                      <div
                        key={`${message.id}-getLocation-${index}`}
                        className="whitespacepraap text-map xs font-semibold italic text--400axed"
                      >
                        <div> Getting location for {part.input.name}...</div>
                      </div>)
                  case "output-available":
                    return (
                      <div
                        key={`${message.id}-getLocation-${index}`}
                        className="whitespacepraap text-map xs font-semibold italic text--400axed"
                      >
                        <div>Location found in {part.output}</div>
                      </div>)
                  case "output-error":
                    return (
                      <div
                        key={`${message.id}-getLocation-${index}`}
                        className="whitespacepraap text-red-400 xs font-semibold italic text--400axed"
                      >
                        <div>Error: {part.errorText}</div>
                      </div>)
                  default:
                    return null;
                }
              case "tool-getWeather":
                switch (part.state) {
                  case "input-streaming":
                    return (
                      <div
                        key={`${message.id}-getWeather-${index}`}
                        className="whitespacepraap text-map xs font-semibold italic text--400axed"
                      >
                        <div> Receiving wether request...</div>
                      </div>)
                  case "input-available":
                    return (
                      <div
                        key={`${message.id}-getWeather-${index}`}
                        className="whitespacepraap text-map xs font-semibold italic text--400axed"
                      >
                        <div> Getting weather for {part.input.city}...</div>
                      </div>)
                  case "output-available":
                    return (
                      <div
                        key={`${message.id}-getWeather-${index}`}
                        className="whitespacepraap text-map xs font-semibold italic text--400axed"
                      >
                        <div> The weather in {part.input.city} is {part.output}</div>
                      </div>)
                  case "output-error":
                    return (
                      <div
                        key={`${message.id}-getWeather-${index}`}
                        className="whitespacepraap text-red-400 xs font-semibold italic text--400axed"
                      >
                        <div>Failed to get weather for {part.errorText}</div>
                      </div>)
                }
                return null;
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
