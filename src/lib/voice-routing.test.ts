import { describe, it } from "node:test";
import assert from "node:assert/strict";
import catalog from "../../voices/catalog.json" with { type: "json" };
import { KOKORO_ENGLISH_VOICES } from "./kokoro-voices.ts";
import { isSpecialtyVoice, KOKORO_SPEAKERS, resolveSpeechRoute } from "./voice-routing.ts";
import { VOICES } from "./voices.ts";

describe("voice-routing", () => {
  it("sends the British butler and Indian English voices to Kokoro", () => {
    assert.equal(resolveSpeechRoute("butler", "kittentts").voice, "bm_george");
    assert.equal(resolveSpeechRoute("mira", "omnivoice").voice, "hf_alpha");
    assert.equal(resolveSpeechRoute("arjun", "kittentts").voice, "hm_omega");
    assert.equal(resolveSpeechRoute("butler", "kittentts").provider, "kokoro");
    assert.equal(resolveSpeechRoute("butler", "omnivoice").model, "kokoro");
    assert.equal(isSpecialtyVoice("mira"), true);
    assert.equal(isSpecialtyVoice("arjun"), true);
  });

  it("does not route the dropped Japanese or German voices as specialty engines", () => {
    for (const id of ["aiko", "haru", "lena", "jonas"]) {
      const route = resolveSpeechRoute(id, "kittentts");
      assert.equal(route.provider, "voicestudio");
      assert.equal(route.model, "kittentts");
      assert.equal(isSpecialtyVoice(id), false);
    }
  });

  it("leaves Leo and the other KittenTTS voices on the selected engine", () => {
    const leo = resolveSpeechRoute("leo", "kittentts");
    assert.equal(leo.provider, "voicestudio");
    assert.equal(leo.model, "kittentts");
    assert.equal(leo.slow, false);
    assert.equal(isSpecialtyVoice("leo"), false);
    assert.equal(isSpecialtyVoice("butler"), true);
  });

  it("routes the American and British Kokoro voices to their speakers", () => {
    assert.equal(resolveSpeechRoute("heart", "omnivoice").voice, "af_heart");
    assert.equal(resolveSpeechRoute("emma", "kittentts").cacheKey, "kokoro:bf_emma");
    for (const voice of KOKORO_ENGLISH_VOICES) {
      assert.equal(resolveSpeechRoute(voice.id, "kittentts").provider, "kokoro");
      assert.equal(voice.accent, voice.speaker.startsWith("a") ? "american" : "british", voice.id);
      assert.equal(voice.gender, voice.speaker[1] === "f" ? "female" : "male", voice.id);
    }
  });

  it("keeps the catalog, the voice list, and the routes in step", () => {
    const pack = catalog.packs.find((item) => item.id === "kokoro")!;
    assert.deepEqual(pack.voices.map((v) => v.id).sort(), Object.keys(KOKORO_SPEAKERS).sort());
    for (const item of pack.voices) {
      const { id, name, note, language, accent, gender } = VOICES.find((v) => v.id === item.id)!;
      assert.deepEqual({ id, name, note, language, accent, gender }, item);
    }
    assert.equal(new Set(VOICES.map((v) => v.id)).size, VOICES.length);
  });

  it("does not mistake object property names for voices", () => {
    assert.equal(isSpecialtyVoice("constructor"), false);
    assert.equal(resolveSpeechRoute("constructor", "kittentts").provider, "voicestudio");
  });
});
