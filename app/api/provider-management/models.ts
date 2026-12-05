import { openai as originalOpenAI } from "@ai-sdk/openai";
import {
    google as originalGoogle,
    type GoogleLanguageModelOptions,
} from "@ai-sdk/google";
import {
    customProvider,
    defaultSettingsMiddleware,
    wrapLanguageModel,
    createProviderRegistry,
} from "ai";

export const customOpenai = customProvider({
    languageModels: {
        fast: originalOpenAI("gpt-5-nano"),
        smart: originalOpenAI("gpt-5-mini"),
        reasoning: wrapLanguageModel({
            model: originalOpenAI("gpt-5-nano"),
            middleware: defaultSettingsMiddleware({
                settings: {
                    providerOptions: {
                        openai: {
                            reasoningEffort: "high",
                        },
                    },
                },
            }),
        }),
    },
    fallbackProvider: originalOpenAI,
});

export const customGoogle = customProvider({
    languageModels: {
        fast: originalGoogle("gemini-3.5-flash-lite"),
        smart: originalGoogle("gemini-3.5-flash"),
        reasoning: wrapLanguageModel({
            model: originalGoogle("gemini-3.5-flash-lite"),
            middleware: defaultSettingsMiddleware({
                settings: {
                    providerOptions: {
                        google: {
                            thinkingConfig: {
                                thinkingLevel: "high",
                                includeThoughts: true,
                            },
                        } satisfies GoogleLanguageModelOptions,
                    },
                },
            }),
        }),
    },
    fallbackProvider: originalGoogle,
});

export const registry = createProviderRegistry({
    openai: customOpenai,
    google: customGoogle,
});