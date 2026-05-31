"use client";

import { useChat } from "@ai-sdk/react";
import {
  DefaultChatTransport,
  lastAssistantMessageIsCompleteWithApprovalResponses,
} from "ai";
import { useState } from "react";

type ExaResult = {
  id: string;
  title: string;
  url: string;
  highlights?: string[];
  publishedDate?: string;
  author?: string;
};

type ExaResponse = {
  results: ExaResult[];
};

export default function Chat() {
  const { messages, sendMessage, addToolApprovalResponse, status } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
  });
  const [input, setInput] = useState("");

  const isLoading = status === "streaming" || status === "submitted";

  return (
    <div className="flex flex-col flex-1 bg-white text-zinc-900 font-sans">
      <div className="flex-1 overflow-y-auto px-4 py-8 space-y-8 max-w-2xl mx-auto w-full">
        {messages.length === 0 && (
          <p className="text-zinc-400 text-sm">
            Ask me to research anything...
          </p>
        )}

        {messages.map((m) => (
          <div key={m.id} className="space-y-2">
            <span className="text-xs text-zinc-400 uppercase tracking-widest font-medium">
              {m.role}
            </span>

            {m.parts?.map((part, i) => {
              if (part.type === "text" && part.text) {
                return (
                  <p
                    key={i}
                    className="text-zinc-800 text-sm leading-relaxed whitespace-pre-wrap"
                  >
                    {part.text}
                  </p>
                );
              }

              if (part.type === "tool-webSearch") {
                switch (part.state) {
                  case "approval-requested":
                    return (
                      <div
                        key={part.toolCallId}
                        className="border border-zinc-200 rounded-lg p-4 space-y-4 bg-zinc-50"
                      >
                        <p className="text-xs text-zinc-400 uppercase tracking-widest font-medium">
                          Search request
                        </p>
                        <p className="text-sm text-zinc-700">
                          <span className="text-zinc-400">Query: </span>
                          {(part.input as { query: string }).query}
                        </p>
                        <div className="flex gap-2">
                          <button
                            onClick={() =>
                              addToolApprovalResponse({
                                id: part.approval.id,
                                approved: true,
                              })
                            }
                            className="px-4 py-1.5 bg-zinc-900 text-white text-xs font-medium rounded hover:bg-zinc-700 transition-colors cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() =>
                              addToolApprovalResponse({
                                id: part.approval.id,
                                approved: false,
                              })
                            }
                            className="px-4 py-1.5 border border-zinc-300 text-zinc-600 text-xs font-medium rounded hover:bg-zinc-100 transition-colors cursor-pointer"
                          >
                            Deny
                          </button>
                        </div>
                      </div>
                    );

                  case "output-available": {
                    const { results = [] } = (part.output as ExaResponse) ?? {};
                    return (
                      <div
                        key={part.toolCallId}
                        className="border border-zinc-100 rounded-lg p-4 space-y-3 bg-zinc-50"
                      >
                        <p className="text-xs text-zinc-400 uppercase tracking-widest font-medium">
                          Sources
                        </p>
                        <ul className="space-y-2">
                          {results.map((r, idx) => (
                            <li key={r.id} className="flex items-start gap-2">
                              <span className="text-zinc-300 text-xs mt-0.5 shrink-0">
                                {idx + 1}.
                              </span>
                              <a
                                href={r.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-zinc-500 text-xs hover:text-zinc-900 underline underline-offset-2 transition-colors"
                              >
                                {r.title || r.url}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  }

                  case "output-denied":
                    return (
                      <p
                        key={part.toolCallId}
                        className="text-xs text-zinc-400 italic"
                      >
                        Search denied.
                      </p>
                    );
                }
              }
            })}
          </div>
        ))}

        {isLoading && (
          <p className="text-xs text-zinc-400 animate-pulse">Thinking...</p>
        )}
      </div>

      <div className="border-t border-zinc-100 p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (input.trim() && !isLoading) {
              sendMessage({ text: input });
              setInput("");
            }
          }}
          className="max-w-2xl mx-auto flex gap-2"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me to research something..."
            disabled={isLoading}
            className="flex-1 bg-white border border-zinc-200 rounded px-4 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 disabled:opacity-40"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="px-4 py-2 bg-zinc-900 text-white text-sm font-medium rounded hover:bg-zinc-700 transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-default"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
