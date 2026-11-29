//! Phonemes for Kokoro voices.
//!
//! Kokoro uses misaki-style IPA, where diphthongs are single letters
//! (A = eɪ, I = aɪ, Q/O = British/American oʊ, W = aʊ, Y = ɔɪ) and dʒ/tʃ are
//! ʤ/ʧ. Words come from the pack's lexicon for the speaker's accent; anything
//! missing goes through the English pipeline and is converted. British drops
//! the r where it is not said and keeps long vowels; American keeps the r and
//! has no length marks.

use std::collections::HashMap;
use std::path::Path;
use std::sync::LazyLock;

use regex::Regex;

use super::english::EnglishG2p;

static PIECE: LazyLock<Regex> = LazyLock::new(|| Regex::new(r"[A-Za-z][A-Za-z'-]*|[.,!?;:—…]").unwrap());

/// Which pronunciations a speaker uses.
#[derive(Clone, Copy, PartialEq, Eq, Hash, Debug)]
pub enum Accent {
    American,
    British,
}

impl Accent {
    /// `af_` and `am_` speakers are American. The Indian English voices use
    /// British words, like Butler.
    pub fn of_speaker(speaker: &str) -> Self {
        if speaker.starts_with('a') {
            Self::American
        } else {
            Self::British
        }
    }

    fn lexicon_file(self) -> &'static str {
        match self {
            Self::American => "lexicon-us-en.txt",
            Self::British => "lexicon-gb-en.txt",
        }
    }
}

pub struct KokoroLexicon {
    accent: Accent,
    words: HashMap<String, String>,
}

const VOWELS: &str = "aeiouæɐɑɒɔəɚɛɜɪʊʌAIOQWYᵊ";

/// Espeak-style US IPA to Kokoro's British symbols.
pub fn to_kokoro_gb(ipa: &str) -> String {
    let mut s = ipa.to_string();
    for (from, to) in [
        ("ɑːɹ", "ɑː"),
        ("ɔːɹ", "ɔː"),
        ("ɪɹ", "ɪə"),
        ("ɛɹ", "ɛə"),
        ("ʊɹ", "ʊə"),
        ("ɜːɹ", "ɜː"),
        ("ɚ", "ə"),
        ("eɪ", "A"),
        ("aɪ", "I"),
        ("oʊ", "Q"),
        ("aʊ", "W"),
        ("ɔɪ", "Y"),
        ("dʒ", "ʤ"),
        ("tʃ", "ʧ"),
        ("ɾ", "t"),
    ] {
        s = s.replace(from, to);
    }
    // Non-rhotic: keep ɹ only before a vowel (stress marks skipped).
    let chars: Vec<char> = s.chars().collect();
    let mut out = String::with_capacity(s.len());
    for (i, &c) in chars.iter().enumerate() {
        if c == 'ɹ' {
            let next = chars[i + 1..].iter().find(|c| !matches!(c, 'ˈ' | 'ˌ' | 'ː'));
            if !next.is_some_and(|n| VOWELS.contains(*n)) {
                continue;
            }
        }
        out.push(c);
    }
    out
}

/// Espeak-style US IPA to Kokoro's American symbols.
pub fn to_kokoro_us(ipa: &str) -> String {
    let mut s = ipa.to_string();
    for (from, to) in [
        ("ɜːɹ", "ɜɹ"),
        ("ɜː", "ɜɹ"),
        ("ɚ", "əɹ"),
        ("eɪ", "A"),
        ("aɪ", "I"),
        ("oʊ", "O"),
        ("aʊ", "W"),
        ("ɔɪ", "Y"),
        ("dʒ", "ʤ"),
        ("tʃ", "ʧ"),
        ("ː", ""),
    ] {
        s = s.replace(from, to);
    }
    s
}

impl KokoroLexicon {
    /// Load the pack's lexicon for `accent` ("word p h o n e s" per line).
    pub fn load(pack_dir: &Path, accent: Accent) -> std::io::Result<Self> {
        let text = std::fs::read_to_string(pack_dir.join(accent.lexicon_file()))?;
        let words = text
            .lines()
            .filter_map(|line| {
                let (word, phones) = line.split_once(' ')?;
                Some((word.to_lowercase(), phones.split_whitespace().collect::<String>()))
            })
            .collect();
        Ok(Self { accent, words })
    }

    /// Kokoro phonemes for normalized text.
    pub fn phonemes(&self, normalized: &str, english: &mut EnglishG2p) -> String {
        let mut out = String::new();
        for m in PIECE.find_iter(normalized) {
            let piece = m.as_str();
            if piece.chars().next().is_some_and(|c| !c.is_alphabetic()) {
                out.push_str(piece);
                out.push(' ');
                continue;
            }
            let lower = piece.to_lowercase();
            let found = self.words.get(&lower).or_else(|| self.words.get(&lower.replace('\'', "")));
            match found {
                Some(phones) => out.push_str(phones),
                None => {
                    let ipa = english.ipa(piece);
                    let ipa = ipa.trim_end_matches(['.', ' ']);
                    out.push_str(&match self.accent {
                        Accent::American => to_kokoro_us(ipa),
                        Accent::British => to_kokoro_gb(ipa),
                    });
                }
            }
            out.push(' ');
        }
        // Punctuation attaches to the word before it.
        out.replace(" .", ".").replace(" ,", ",").replace(" !", "!").replace(" ?", "?").replace(" ;", ";").replace(" :", ":").trim().to_string()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn converts_to_american_kokoro_symbols() {
        // Same spellings as the pack's lexicon-us-en.txt.
        assert_eq!(to_kokoro_us("həlˈoʊ"), "həlˈO");
        assert_eq!(to_kokoro_us("kˈɑːɹ"), "kˈɑɹ");
        assert_eq!(to_kokoro_us("wˈɔːɾɚ"), "wˈɔɾəɹ");
        assert_eq!(to_kokoro_us("wˈɜːld"), "wˈɜɹld");
        assert_eq!(to_kokoro_us("bˈɜːɹd"), "bˈɜɹd");
    }

    #[test]
    fn picks_the_accent_from_the_speaker() {
        assert_eq!(Accent::of_speaker("af_heart"), Accent::American);
        assert_eq!(Accent::of_speaker("am_puck"), Accent::American);
        assert_eq!(Accent::of_speaker("bm_george"), Accent::British);
        assert_eq!(Accent::of_speaker("hf_alpha"), Accent::British);
    }

    #[test]
    fn converts_to_british_kokoro_symbols() {
        assert_eq!(to_kokoro_gb("həlˈoʊ"), "həlˈQ");
        assert_eq!(to_kokoro_gb("kˈɑːɹ"), "kˈɑː");
        assert_eq!(to_kokoro_gb("wˈɔːɾɚ"), "wˈɔːtə");
        assert_eq!(to_kokoro_gb("ɹˈɛd"), "ɹˈɛd");
        assert_eq!(to_kokoro_gb("dʒˈʌdʒ"), "ʤˈʌʤ");
    }
}
