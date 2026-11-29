"use client";

import { useState, useRef } from "react";

interface TranscriptResult {
  text: string;
  segments?: Array<{
    text: string;
    startSecond: number;
    endSecond: number;
  }>;
  language?: string;
  durationInSeconds?: number;
}

export default function TranscribeAudioPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<TranscriptResult | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setTranscript(null);
      setError(null);
    }
  };

  const resetAudio = () => {
    setSelectedFile(null);
    setTranscript(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!selectedFile) {
      setError("Please select an audio file");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("audio", selectedFile);

      const response = await fetch("/api/transcribe-audio", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to transcribe audio");
      }

      setTranscript(data);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      console.error("Error transcribing audio:", error);
      setError(
        error instanceof Error ? error.message : "Something went wrong"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col w-full max-w-md py-12 pb-28 mx-auto px-4 gap-4">
      {error && <p className="text-red-500 text-sm">{error}</p>}

      {isLoading && (
        <p className="text-sm text-zinc-400 animate-pulse">
          Transcribing audio...
        </p>
      )}

      {transcript && !isLoading && (
        <div className="flex flex-col p-4 rounded-lg bg-zinc-800/80 border border-zinc-700 gap-2">
          <div className="text-xs font-semibold text-zinc-400">
            Transcript
          </div>
          <p className="whitespace-pre-wrap text-sm leading-relaxed">
            {transcript.text}
          </p>
          {(transcript.language || transcript.durationInSeconds) && (
            <div className="flex gap-4 text-xs text-zinc-400 pt-2 border-t border-zinc-700">
              {transcript.language && (
                <span>Language: {transcript.language}</span>
              )}
              {transcript.durationInSeconds !== undefined && (
                <span>Duration: {transcript.durationInSeconds.toFixed(1)}s</span>
              )}
            </div>
          )}
        </div>
      )}

      <form
        className="fixed bottom-0 w-full max-w-md mx-auto left-0 right-0 p-4 bg-black border-t border-zinc-800"
        onSubmit={handleSubmit}
      >
        <div className="flex flex-col gap-3">
          {selectedFile && (
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span className="truncate">Selected: {selectedFile.name}</span>
              <button
                type="button"
                onClick={resetAudio}
                className="text-red-400 hover:text-red-500"
              >
                Remove
              </button>
            </div>
          )}
          <div className="flex gap-2">
            <input
              id="audio-upload"
              type="file"
              accept="audio/*"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
            />
            <label
              htmlFor="audio-upload"
              className="flex-1 bg-zinc-800 text-white text-sm p-2 border border-zinc-700 rounded shadow-xl cursor-pointer hover:bg-zinc-700 transition-colors text-center"
            >
              {selectedFile ? "Change audio file" : "Select audio file"}
            </label>
            <button
              type="submit"
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 transition-colors disabled:opacity-50"
              disabled={isLoading || !selectedFile}
            >
              Transcribe
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
