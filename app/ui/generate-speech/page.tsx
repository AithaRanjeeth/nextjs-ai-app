"use client";

import { useState, useRef, useEffect } from "react";

export default function GenerateSpeechPage() {
  const [text, setText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasAudio, setHasAudio] = useState(false);

  const audioUrlRef = useRef<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!text.trim()) return;

    setIsLoading(true);
    setError(null);
    setHasAudio(false);

    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }

    const currentText = text;
    setText("");

    try {
      const response = await fetch("/api/generate-speech", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: currentText }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Failed to generate speech");
      }

      const blob = await response.blob();
      audioUrlRef.current = URL.createObjectURL(blob);
      audioRef.current = new Audio(audioUrlRef.current);

      setHasAudio(true);
      audioRef.current.play();
    } catch (error) {
      console.error("Error generating speech:", error);
      setError(
        error instanceof Error ? error.message : "Something went wrong"
      );
      setHasAudio(false);
    } finally {
      setIsLoading(false);
    }
  };

  const replayAudio = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
    }
  };

  useEffect(() => {
    return () => {
      if (audioUrlRef.current) {
        URL.revokeObjectURL(audioUrlRef.current);
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
    };
  }, []);

  return (
    <div className="flex flex-col w-full max-w-md py-12 pb-28 mx-auto px-4 gap-4">
      {error && <p className="text-red-500 text-sm">{error}</p>}

      {isLoading && (
        <p className="text-sm text-zinc-400 animate-pulse">
          Generating speech...
        </p>
      )}

      {hasAudio && !isLoading && (
        <div className="flex items-center justify-between p-4 rounded-lg bg-zinc-800/80 border border-zinc-700">
          <span className="text-sm text-zinc-300">Speech ready</span>
          <button
            type="button"
            onClick={replayAudio}
            className="bg-blue-500 text-white text-sm px-4 py-2 rounded hover:bg-blue-600 transition-colors"
          >
            Replay Audio
          </button>
        </div>
      )}

      <form
        className="fixed bottom-0 w-full max-w-md mx-auto left-0 right-0 p-4 bg-black border-t border-zinc-800"
        onSubmit={handleSubmit}
      >
        <div className="flex gap-2">
          <input
            className="flex-1 bg-zinc-800 text-white placeholder-zinc-400 p-2 border border-zinc-700 rounded shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter text to convert to speech"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={isLoading}
          />
          <button
            type="submit"
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors disabled:opacity-50"
            disabled={isLoading || !text.trim()}
          >
            Generate
          </button>
        </div>
      </form>
    </div>
  );
}
