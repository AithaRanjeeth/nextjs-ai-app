"use client";

import { useState } from "react";
import { useObject } from "@ai-sdk/react";
import { recipeSchema } from "@/app/api/structured-data/schema";

export default function StructuredDataPage() {
  const [dishName, setDishName] = useState("");
  const { submit, object, isLoading, stop } = useObject({
    api: "/api/structured-data",
    schema: recipeSchema,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submit({
      dish: dishName,
    });
    setDishName("");
  };

  return (
    <div className="flex flex-col w-full max-w-md py-12 pb-28 mx-auto px-4 gap-4">
      {object !== undefined && (
        <div className="bg-zinc-800/80 border border-zinc-700 self-start max-w-[85%] p-4 rounded-lg">
          <h2 className="text-xl font-bold text-white mb-2">{object.recipe?.name}</h2>
          
          {object?.recipe?.ingredients &&
            object.recipe?.ingredients.map((ingredient, index) => (
              <p key={ingredient?.name ?? index} className="text-zinc-400">
                {ingredient?.name}: {ingredient?.quantity}
              </p>
            ))}
        </div>
      )}
      {
        object?.recipe?.steps && (
          <div>
            <h3 className="text-lg font-bold text-white mb-2">Steps</h3>
            <ol>
              {object.recipe.steps.map((step, index) => (
                <li key={index} className="text-zinc-400">
                  <span>{index + 1}. {step}</span>
                </li>
              ))}
            </ol>
          </div>
        )
      }
      <form
        className="fixed bottom-0 w-full max-w-md mx-auto left-0 right-0 p-4 bg-black border-t border-zinc-800"
        onSubmit={handleSubmit}
      >
        <div className="flex gap-2">
          <input
            type="text"
            className="flex-1 bg-zinc-800 text-white placeholder-zinc-400 p-2 border border-zinc-700 rounded shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter a dish name"
            value={dishName}
            onChange={(e) => setDishName(e.target.value)}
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
              disabled={isLoading || !dishName}
            >
              Generate
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
