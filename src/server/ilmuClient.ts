export interface IlmuMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export async function callIlmuChat(messages: IlmuMessage[]): Promise<string> {
  const apiKey = process.env.ILMU_API_KEY;
  const baseUrl = process.env.ILMU_API_BASE_URL ?? "https://api.ilmu.ai/v1";
  const model = process.env.ILMU_MODEL ?? "ILMU-GLM-5.3-Flash";

  if (!apiKey) {
    throw new Error("ILMU_API_KEY is not configured on the server.");
  }

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ model, messages, temperature: 0.2 }),
  });

  if (!res.ok) {
    throw new Error(`ILMU API error: ${res.status}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return data.choices?.[0]?.message?.content ?? "";
}
