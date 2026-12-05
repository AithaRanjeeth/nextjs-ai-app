import { UIMessage } from "ai";
import z from "zod";

export const messageMetaData = z.object({
    createdAt: z.number().optional(),
    totalTokens: z.number().optional(),
})

export type MessageMetadata = z.infer<typeof messageMetaData>;

export type MyUIMessage = UIMessage<MessageMetadata>;
