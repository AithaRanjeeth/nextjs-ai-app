"use client";

import type { ChatMessage } from "@/app/api/client-side-tools/route";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, lastAssistantMessageIsCompleteWithToolCalls } from "ai";
import { Image } from "@imagekit/next";
import { useState, useRef } from "react";

function buildTransformationUrl(baseUrl: string, transformation: string): string {
  const seperator = baseUrl.includes("?") ? "&" : "?"
  return `${baseUrl}${seperator}tr=${transformation}`;
}

export default function CLientSideToolPage() {
  const [input, setInput] = useState("");
  const [files, setFiles] = useState<FileList | undefined>(undefined);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const { messages, sendMessage, status, error, stop, addToolResult } = useChat<ChatMessage>({
    transport: new DefaultChatTransport({
      api: "/api/client-side-tools",
    }),
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
    async onToolCall({ toolCall }) {
      if (toolCall.dynamic) {
        return;
      }
      switch (toolCall.toolName) {
        case "changeBackground":
          {
            const { imageUrl, backgroundPrompt } = toolCall.input;

            const transformation = `e-changebg-prompt-${backgroundPrompt}`;
            const transformedUrl = buildTransformationUrl(
              imageUrl,
              transformation,
            );

            addToolResult({
              tool: "changeBackground",
              toolCallId: toolCall.toolCallId,
              output: transformedUrl,
            });
          }
          break;
        case "removeBackground":
          {
            const { imageUrl } = toolCall.input

            const transformation = `e-removebg`
            const transformedUrl = buildTransformationUrl(imageUrl, transformation)

            addToolResult({
              tool: "removeBackground",
              toolCallId: toolCall.toolCallId,
              output: transformedUrl,
            })
          }
          break;
      }
    }
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() && !files?.length) return;
    sendMessage({ text: input, files });
    setInput("");
    setFiles(undefined);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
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
              case "file":
                if (part.mediaType.startsWith("image/")) {
                  return (
                    <img
                      key={`${message.id}-${index}`}
                      src={part.url}
                      alt={part.filename ?? "image"}
                      width={500}
                      height={500}
                    />
                  );
                }
                if (part.mediaType.startsWith("application/pdf")) {
                  return (
                    <iframe
                      key={`${message.id}-${index}`}
                      src={part.url}
                      title={part.filename ?? "pdf"}
                      width={500}
                      height={500}
                    />
                  );
                }
                return null;
              case "tool-generateImage":
                switch (part.state) {
                  case "input-streaming":
                    return (
                      <div
                        key={`${message.id}-generateImage-${index}`}
                        className="bg-zinc-900/60 border border-zinc-700/80 p-2 rounded mt-1 mb-2"
                      >
                        <div className="text-xs text-zinc-400">
                          Receiving image generation request...
                        </div>
                        <pre className="text-xs text-zinc-300 mt-1 overflow-x-auto">
                          {JSON.stringify(part.input, null, 2)}
                        </pre>
                      </div>
                    );
                  case "input-available":
                    return (
                      <div
                        key={`${message.id}-generateImage-${index}`}
                        className="bg-zinc-900/60 border border-zinc-700/80 p-2 rounded mt-1 mb-2"
                      >
                        <div className="text-xs text-zinc-400 animate-pulse">
                          Generating image for: &ldquo;{part.input.prompt}&rdquo;...
                        </div>
                      </div>
                    );
                  case "output-available":
                    return (
                      <div
                        key={`${message.id}-generateImage-${index}`}
                        className="bg-zinc-900/60 border border-zinc-700/80 p-2 rounded mt-1 mb-2"
                      >
                        <Image
                          urlEndpoint={
                            process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT
                          }
                          src={part.output}
                          alt={part.input.prompt || "Generated image"}
                          width={500}
                          height={500}
                          className="rounded-lg w-full h-auto"
                        />
                      </div>
                    );
                  case "output-error":
                    return (
                      <div
                        key={`${message.id}-generateImage-${index}`}
                        className="bg-red-950/40 border border-red-500/40 p-2 rounded mt-1 mb-2"
                      >
                        <div className="text-xs text-red-400">
                          Error generating image: {part.errorText}
                        </div>
                      </div>
                    );
                  default:
                    return null;
                }
              case "tool-changeBackground":
                switch (part.state) {
                  case "input-available":
                    return (
                      <div
                        key={`${message.id}-changeBackground-${index}`}
                        className="bg-zinc-900/60 border border-zinc-700/80 p-2 rounded mt-1 mb-2"
                      >
                        <div className="text-xs text-zinc-400 animate-pulse">
                          Changing background to {part.input.backgroundPrompt}
                        </div>
                      </div>
                    );
                  case "output-available":
                    return (
                      <div
                        key={`${message.id}-changeBackground-${index}`}
                        className="bg-zinc-900/60 border border-zinc-700/80 p-2 rounded mt-1 mb-2"
                      >
                        <div>Background changed</div>
                        <Image
                          urlEndpoint={
                            process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT
                          }
                          src={part.output}
                          alt={part.input.backgroundPrompt || "Change background image"}
                          width={500}
                          height={500}
                          className="rounded-lg w-full h-auto"
                        />
                      </div>
                    );
                }
              case "tool-removeBackground":
                switch (part.state) {
                  case "input-available":
                    return (
                      <div
                        key={`${message.id}-changeBackground-${index}`}
                        className="bg-zinc-900/60 border border-zinc-700/80 p-2 rounded mt-1 mb-2"
                      >
                        <div className="text-xs text-zinc-400 animate-pulse">
                          Removing background... {part.input.backgroundPrompt}
                        </div>
                      </div>
                    );
                  case "output-available":
                    return (
                      <div
                        key={`${message.id}-changeBackground-${index}`}
                        className="bg-zinc-900/60 border border-zinc-700/80 p-2 rounded mt-1 mb-2"
                      >
                        <div>Background removed</div>
                        <Image
                          urlEndpoint={
                            process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT
                          }
                          src={part.output}
                          alt={"Transformed image"}
                          width={500}
                          height={500}
                          className="rounded-lg w-full h-auto"
                        />
                      </div>
                    );
                }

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
        <div className="flex flex-col gap-3">
          <div>
            <label
              htmlFor="file-upload"
              className="flex items-center gap-2 text-sm text-white"
            >
              {files?.length ? (
                <>{files.length} file(s) selected</>
              ) : (
                <>Upload files</>
              )}
            </label>
            <input
              id="file-upload"
              type="file"
              multiple
              ref={fileInputRef}
              onChange={(e) => setFiles(e.target.files || undefined)}
              className="hidden"
            />
          </div>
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
        </div>
      </form>
    </div>
  );
}
