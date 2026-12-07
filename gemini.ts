/**
 * Client minimal de l'API Gemini (Google AI Studio) pour Magic Studio.
 * Modèle par défaut : gemini-4-neon (Gemini 4 Neon).
 *  - REST : POST {base}/v1beta/models/{model}:generateContent
 *  - Auth : en-tête x-goog-api-key
 *  - Réflexion : generationConfig.thinkingConfig.thinkingLevel = low | medium | high | xhigh
 *    (thinkingBudget est obsolète sur Gemini 4 et provoque une erreur 400).
 * Usage strictement serveur : la clé ne doit jamais être envoyée au navigateur.
 */

export const GEMINI_DEFAULT_MODEL = "gemini-4-neon";

export type ThinkingLevel = "low" | "medium" | "high" | "xhigh";

export interface GeminiConfig {
  apiKey: string;
  model: string;
  baseUrl: string;
  enabled: boolean;
}

export function getGeminiConfig(): GeminiConfig {
  const apiKey = (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    ""
  ).trim();
  const model = (process.env.GEMINI_MODEL || "").trim() || GEMINI_DEFAULT_MODEL;
  const baseUrl = (process.env.GEMINI_API_BASE_URL || "https://generativelanguage.googleapis.com")
    .trim()
    .replace(/\/+$/, "");
  return { apiKey, model, baseUrl, enabled: apiKey.length > 0 };
}

export class GeminiError extends Error {
  status: number;

  constructor(message: string, status = 502) {
    super(message);
    this.name = "GeminiError";
    this.status = status;
  }
}

interface GeminiPart {
  text?: string;
  thought?: boolean;
}

interface GeminiResponse {
  candidates?: { content?: { parts?: GeminiPart[] }; finishReason?: string }[];
  modelVersion?: string;
  promptFeedback?: { blockReason?: string };
  error?: { message?: string; status?: string };
}

export interface GeminiRequest {
  prompt: string;
  system?: string;
  json?: boolean;
  thinkingLevel?: ThinkingLevel;
  timeoutMs?: number;
}

export async function generateWithGemini(
  request: GeminiRequest
): Promise<{ text: string; model: string }> {
  const config = getGeminiConfig();
  if (!config.enabled) {
    throw new GeminiError(
      "Aucune clé GEMINI_API_KEY configurée : Magic Studio fonctionne en mode local.",
      503
    );
  }

  const endpoint = `${config.baseUrl}/v1beta/models/${encodeURIComponent(config.model)}:generateContent`;

  const send = async (withThinking: boolean): Promise<Response> => {
    const generationConfig: Record<string, unknown> = {};
    if (withThinking) {
      generationConfig.thinkingConfig = { thinkingLevel: request.thinkingLevel ?? "low" };
    }
    if (request.json) generationConfig.responseMimeType = "application/json";

    const body: Record<string, unknown> = {
      contents: [{ role: "user", parts: [{ text: request.prompt }] }],
      generationConfig,
    };
    if (request.system) body.systemInstruction = { parts: [{ text: request.system }] };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), request.timeoutMs ?? 50000);
    try {
      return await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": config.apiKey,
        },
        body: JSON.stringify(body),
        signal: controller.signal,
        cache: "no-store",
      });
    } finally {
      clearTimeout(timer);
    }
  };

  let response: Response;
  try {
    response = await send(true);
    if (response.status === 400) {
      const peek = (await response.clone().json().catch(() => null)) as GeminiResponse | null;
      // Modèle plus ancien choisi via GEMINI_MODEL, sans niveaux de réflexion : nouvel essai sans.
      if (/thinking/i.test(peek?.error?.message ?? "")) {
        response = await send(false);
      }
    }
  } catch (err) {
    if ((err as { name?: string })?.name === "AbortError") {
      throw new GeminiError(
        `${config.model} n'a pas répondu à temps. Réessayez avec une demande plus courte.`,
        504
      );
    }
    throw new GeminiError("Impossible de joindre l'API Gemini (réseau).", 502);
  }

  const data = (await response.json().catch(() => null)) as GeminiResponse | null;
  if (!response.ok) {
    const detail = data?.error?.message || `HTTP ${response.status}`;
    throw new GeminiError(`API Gemini : ${detail}`, response.status === 429 ? 429 : 502);
  }
  if (data?.promptFeedback?.blockReason) {
    throw new GeminiError(`Demande refusée par Gemini (${data.promptFeedback.blockReason}).`, 422);
  }

  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  const text = parts
    .filter((part) => !part.thought && typeof part.text === "string")
    .map((part) => part.text as string)
    .join("")
    .trim();

  if (!text) {
    throw new GeminiError("Réponse vide de Gemini. Réessayez.", 502);
  }
  return { text, model: data?.modelVersion || config.model };
}

/** Extrait un objet JSON d'une réponse (tolère les blocs ```json et le texte parasite). */
export function extractJson<T>(raw: string): T | null {
  let source = raw.trim();
  const fenced = source.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) source = fenced[1].trim();
  try {
    return JSON.parse(source) as T;
  } catch {
    // on tente une extraction plus permissive ci-dessous
  }
  const objStart = source.indexOf("{");
  const arrStart = source.indexOf("[");
  const start = arrStart !== -1 && (objStart === -1 || arrStart < objStart) ? arrStart : objStart;
  const end = Math.max(source.lastIndexOf("}"), source.lastIndexOf("]"));
  if (start !== -1 && end > start) {
    try {
      return JSON.parse(source.slice(start, end + 1)) as T;
    } catch {
      return null;
    }
  }
  return null;
}
