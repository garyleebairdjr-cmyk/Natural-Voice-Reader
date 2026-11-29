/** Route a reader voice to the engine that can actually produce it. */
import { KOKORO_ENGLISH_VOICES } from "./kokoro-voices.ts";

export type SpeechProvider = "kokoro" | "voicestudio";

export type SpeechRoute = {
  provider: SpeechProvider;
  /** Engine id used in requests and cache keys. */
  model: string;
  /** Speaker or preset sent to that engine. */
  voice: string;
  instruct?: string;
  cacheKey: string;
  slow: boolean;
  label: string;
};

/** Official Kokoro-82M speaker for each reader voice that uses Kokoro. */
export const KOKORO_SPEAKERS: Record<string, string> = {
  butler: "bm_george",
  mira: "hf_alpha",
  arjun: "hm_omega",
  ...Object.fromEntries(KOKORO_ENGLISH_VOICES.map((voice) => [voice.id, voice.speaker])),
};

export function isSpecialtyVoice(voiceId: string): boolean {
  return Object.hasOwn(KOKORO_SPEAKERS, voiceId);
}

export function resolveSpeechRoute(voiceId: string, selectedModel: string): SpeechRoute {
  const kokoro = isSpecialtyVoice(voiceId) ? KOKORO_SPEAKERS[voiceId] : undefined;
  if (kokoro) {
    return {
      provider: "kokoro",
      model: "kokoro",
      voice: kokoro,
      cacheKey: `kokoro:${kokoro}`,
      slow: false,
      label: "Kokoro",
    };
  }
  const model = selectedModel === "omnivoice" ? "omnivoice" : "kittentts";
  return {
    provider: "voicestudio",
    model,
    voice: "",
    cacheKey: model,
    slow: model === "omnivoice",
    label: model === "omnivoice" ? "OmniVoice" : "KittenTTS",
  };
}
