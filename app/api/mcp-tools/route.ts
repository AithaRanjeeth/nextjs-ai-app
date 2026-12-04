import { google } from "@ai-sdk/google";
import { streamText, UIMessage, InferUITools, convertToModelMessages, tool, UIDataTypes, stepCountIs } from "ai";
import { z } from "zod";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp";
import { createMCPClient } from "@ai-sdk/mcp";

const tools = {
  getWeather: tool({
    description: "Get the weather for a location",
    inputSchema: z.object({
      city: z.string().describe("The city to get the weather for"),
    }),
    execute: async ({ city }) => {
      if (city === "Error City") {
        throw new Error("Weather service unavailable");
      }
      if (city === "Gotham city") {
        return "70F and cloudy";
      } else if (city === "Metropolis") {
        return "80F and sunny";
      } else {
        return "Unknown";
      }
    },
  }),
}

export type ChatTools = InferUITools<typeof tools>
export type ChatMessage = UIMessage<never, UIDataTypes, ChatTools>

export async function POST(req: Request) {
  try {
    const { messages }: { messages: ChatMessage[] } = await req.json();

    const httpTransport = new StreamableHTTPClientTransport(
      new URL("https://app.mockmcp.com/servers/Q_xpPNedmjDb/mcp"),
      {
        requestInit: {
          headers: {
            "Authorization": "Bearer mcp_m2m_Uj0RCt8VjyZuG-7Ul5pWcjg6mohy1EHmVCYcXz5PqaY_2eafce7e2cb47093",
          }
        }
      }
    )

    const mcpClient = await createMCPClient({
      transport: httpTransport,     
    })

    const mcpTools = await mcpClient.tools();

    const result = streamText({
      model: google("gemini-3.5-flash-lite"),
      messages: await convertToModelMessages(messages),
      tools: {...mcpTools, ...tools},
      stopWhen: stepCountIs(2),
      onFinish: async () => {
        await mcpClient.close();
      },
      onError: async (error) => {
        await mcpClient.close();
        console.error("Error durnig streaming", error);
      },
    });
    result.usage.then((usage) => console.log(usage));

    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("error streaming", error);
    return new Response("Failed to stream chat completion", { status: 500 });
  }
}
