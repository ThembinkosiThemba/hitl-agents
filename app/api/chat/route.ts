import { streamText, convertToModelMessages } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { webSearch } from "@exalabs/ai-sdk";

const exaSearch = webSearch({
  numResults: 5,
  contents: {
    highlights: true,
  },
});

export async function POST(req: Request) {
  const { messages } = await req.json();

  const google = createGoogleGenerativeAI({
    apiKey: process.env.GOOGLE_API_KEY!,
  });

  const result = streamText({
    model: google("gemini-2.5-flash"),
    system:
      "You are a research assistant. Search the web when needed to answer questions. " +
      "Present findings clearly and always cite your sources by referencing the URLs returned. " +
      "If a search is denied by the user, do not retry it — inform them the action was not performed.",
    messages: await convertToModelMessages(messages),
    tools: {
      webSearch: { ...exaSearch, needsApproval: true },
    },
  });

  return result.toUIMessageStreamResponse();
}
