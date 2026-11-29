import { google } from "@ai-sdk/google";
import { streamText } from "ai";
export async function POST(req: Request) {
    try{
        const {prompt} = await req.json();
        const result = await streamText({
            model: google('gemini-3.5-flash-lite'),
            prompt
        })
        result.usage.then((usage => {
            console.log(usage);
        }))
        return result.toUIMessageStreamResponse();
    }catch(error){
        console.log(error);
        return new Response("Error", {
            status: 500
        })
    }
}