# Human-in-the-Loop Search Agent

A Next.js assistant that gates web searches behind user approval, built with the AI SDK's native `needsApproval` feature, Google Gemini, and Exa.

This is very useful for adding `human-in-the-loop` structures around agent functionaliy, which allows your supervision when agents are performing actions.

## Flow

1. User sends a message
2. Gemini decides to call the `webSearch` tool
3. The UI surfaces the search query: user clicks **Approve** or **Deny**
4. On approval, Exa runs the search and the model synthesizes results with sources

## Project Structure

| File                    | Purpose                                                                    |
| ----------------------- | -------------------------------------------------------------------------- |
| `app/api/chat/route.ts` | `streamText` with Gemini + Exa `webSearch` tool with `needsApproval: true` |
| `app/page.tsx`          | Chat UI which renders approval buttons and source list per tool state      |

## Setup

```bash
GOOGLE_GENERATIVE_AI_API_KEY=
EXA_API_KEY=
```

```bash
pnpm install
pnpm dev
```

## Key Concepts

**`needsApproval`** — added to any AI SDK tool to pause execution until the user responds. Accepts `true` or an async function `(input) => boolean` for conditional approval.

**`addToolApprovalResponse`** — called from the `useChat` hook with `{ id, approved: true | false }` to record the user's decision.

**`sendAutomaticallyWhen`** — set to `lastAssistantMessageIsCompleteWithApprovalResponses` so the conversation continues automatically once all pending approvals are resolved.

**Tool states rendered in the UI:**

- `approval-requested` — show query + Approve/Deny buttons
- `output-available` — show source list from Exa results
- `output-denied` — show denial note; model is instructed not to retry
