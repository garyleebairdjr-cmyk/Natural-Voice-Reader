/** American and British voices in the Kokoro pack, best rated first in each group. */
import type { Voice } from "./voices.ts";

/**
 * Notes are measured, not guessed: pitch and pace come from sample clips, and
 * the ratings come from the grades in Kokoro-82M's VOICES.md. Left out on
 * purpose: am_santa (novelty) and am_adam (graded F+).
 */
export const KOKORO_ENGLISH_VOICES: (Voice & { speaker: string })[] = [
  { id: "heart", speaker: "af_heart", name: "Heart", note: "Higher voice. Kokoro's top-rated voice.", language: "en-US", accent: "american", gender: "female" },
  { id: "bella", speaker: "af_bella", name: "Bella", note: "Higher voice. Highly rated.", language: "en-US", accent: "american", gender: "female" },
  { id: "nicole", speaker: "af_nicole", name: "Nicole", note: "Lower voice, unhurried. Highly rated.", language: "en-US", accent: "american", gender: "female" },
  { id: "aoede", speaker: "af_aoede", name: "Aoede", note: "Medium voice.", language: "en-US", accent: "american", gender: "female" },
  { id: "kore", speaker: "af_kore", name: "Kore", note: "Lower voice.", language: "en-US", accent: "american", gender: "female" },
  { id: "sarah", speaker: "af_sarah", name: "Sarah", note: "Higher voice.", language: "en-US", accent: "american", gender: "female" },
  { id: "alloy", speaker: "af_alloy", name: "Alloy", note: "Lower voice.", language: "en-US", accent: "american", gender: "female" },
  { id: "nova", speaker: "af_nova", name: "Nova", note: "Lower voice, quiet.", language: "en-US", accent: "american", gender: "female" },
  { id: "sky", speaker: "af_sky", name: "Sky", note: "Lower voice.", language: "en-US", accent: "american", gender: "female" },
  { id: "jessica", speaker: "af_jessica", name: "Jessica", note: "Higher voice. Less training data.", language: "en-US", accent: "american", gender: "female" },
  { id: "river", speaker: "af_river", name: "River", note: "Medium voice. Less training data.", language: "en-US", accent: "american", gender: "female" },
  { id: "fenrir", speaker: "am_fenrir", name: "Fenrir", note: "Higher voice.", language: "en-US", accent: "american", gender: "male" },
  { id: "michael", speaker: "am_michael", name: "Michael", note: "Medium voice.", language: "en-US", accent: "american", gender: "male" },
  { id: "puck", speaker: "am_puck", name: "Puck", note: "Medium voice.", language: "en-US", accent: "american", gender: "male" },
  { id: "echo", speaker: "am_echo", name: "Echo", note: "Lower voice. Less training data.", language: "en-US", accent: "american", gender: "male" },
  { id: "eric", speaker: "am_eric", name: "Eric", note: "Higher voice. Less training data.", language: "en-US", accent: "american", gender: "male" },
  { id: "liam", speaker: "am_liam", name: "Liam", note: "Medium voice. Less training data.", language: "en-US", accent: "american", gender: "male" },
  { id: "onyx", speaker: "am_onyx", name: "Onyx", note: "Deep voice. Less training data.", language: "en-US", accent: "american", gender: "male" },
  { id: "emma", speaker: "bf_emma", name: "Emma", note: "Medium voice. Highly rated.", language: "en-GB", accent: "british", gender: "female" },
  { id: "isabella", speaker: "bf_isabella", name: "Isabella", note: "Higher voice.", language: "en-GB", accent: "british", gender: "female" },
  { id: "alice", speaker: "bf_alice", name: "Alice", note: "Higher voice, unhurried. Less training data.", language: "en-GB", accent: "british", gender: "female" },
  { id: "lily", speaker: "bf_lily", name: "Lily", note: "Medium voice, unhurried. Less training data.", language: "en-GB", accent: "british", gender: "female" },
  { id: "fable", speaker: "bm_fable", name: "Fable", note: "Medium voice, unhurried.", language: "en-GB", accent: "british", gender: "male" },
  { id: "daniel", speaker: "bm_daniel", name: "Daniel", note: "Medium voice. Less training data.", language: "en-GB", accent: "british", gender: "male" },
  { id: "lewis", speaker: "bm_lewis", name: "Lewis", note: "Deep voice. Less training data.", language: "en-GB", accent: "british", gender: "male" },
];
