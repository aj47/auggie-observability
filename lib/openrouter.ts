export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface OpenRouterResponseChoice {
  message?: { role: string; content: string };
}

export interface OpenRouterResponse {
  choices?: OpenRouterResponseChoice[];
}

export async function openrouterChat(messages: ChatMessage[], model = "x-ai/grok-4-fast:free"): Promise<OpenRouterResponse> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not set");
  }

  const body = {
    model,
    messages,
    response_format: { type: "json_object" },
  };

  const init: RequestInit = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  };

  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", init as any);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`OpenRouter request failed: ${res.status} ${text}`);
  }
  return (await res.json()) as OpenRouterResponse;
}

