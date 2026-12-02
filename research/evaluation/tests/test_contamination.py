"""Tests for the n-gram contamination checker (no network or GPU needed)."""

import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "tools"))

import contamination as c  # noqa: E402


def test_tokens_keep_indic_words_whole():
    assert c.tokens("प्रकाश संश्लेषण क्या है?") == ["प्रकाश", "संश्लेषण", "क्या", "है"]
    assert c.tokens("Hello, World!") == ["hello", "world"]


def test_ngram_hit_and_miss():
    idx = c.Index([3])
    idx.add("the quick brown fox jumps over the lazy dog")
    assert idx.hit("a quick brown fox appeared", 3)        # shares 'quick brown fox'
    assert not idx.hit("a slow brown cat appeared", 3)


def test_short_items_need_exact_match():
    idx = c.Index([13])
    idx.add("What is photosynthesis?")
    assert idx.hit("what is photosynthesis", 13)
    assert not idx.hit("what is respiration", 13)


def test_report_and_training_loader(tmp_path):
    train = tmp_path / "train.jsonl"
    train.write_text(
        json.dumps({"messages": [{"role": "user", "content": "जेनेट की बतखें प्रतिदिन 16 अंडे देती हैं और वह तीन खाती है"}]}, ensure_ascii=False)
        + "\n",
        encoding="utf-8",
    )
    idx = c.Index([8])
    for text in c.training_texts(train):
        idx.add(text)
    items = {"leaked": ["जेनेट की बतखें प्रतिदिन 16 अंडे देती हैं और वह तीन खाती है। कितने बचे?"], "clean": ["एक त्रिभुज के कोणों का योग कितना होता है और क्यों यह हमेशा समान रहता है?"]}
    rows = c.report(idx, [("demo", "x", "leaked", "test", "q"), ("demo", "x", "clean", "test", "q")], load=lambda s: items[s[2]])
    assert rows[0]["flagged_8gram"] == 1 and rows[1]["flagged_8gram"] == 0
