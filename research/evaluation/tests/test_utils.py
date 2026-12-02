"""Unit tests for the Vidya Indic scoring hooks. Run: python -m pytest research/evaluation/tests -q"""

import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "tasks" / "vidya_indic"))

import utils  # noqa: E402

DOC = {"answer": "Janet sells 16 - 3 - 4 = 9 duck eggs a day.\n#### 18"}


def test_reference_answer():
    assert utils.reference_answer(DOC) == 18
    assert utils.reference_answer({"answer": "... #### 1,250"}) == 1250


def test_indic_digits_are_normalised():
    assert utils.extract_final_number("उत्तर: १८ डॉलर") == 18          # Devanagari
    assert utils.extract_final_number("উত্তর ১৮") == 18                # Bengali
    assert utils.extract_final_number("விடை ௧௮") == 18                 # Tamil
    assert utils.extract_final_number("జవాబు ౧౮") == 18                # Telugu


def test_marker_and_boxed_take_priority_over_last_number():
    assert utils.extract_final_number("#### 18\nCheck: 2 + 2 = 4") == 18
    assert utils.extract_final_number(r"so \boxed{42} (verified in 3 steps)") == 42


def test_indian_thousands_separators():
    assert utils.extract_final_number("कुल ₹1,00,000 हुए") == 100000


def test_think_blocks_are_ignored():
    assert utils.extract_final_number("<think>maybe 7</think> The answer is 18") == 18


def test_no_number_returns_none():
    assert utils.extract_final_number("मुझे नहीं पता") is None


def test_process_results_scores_correct_and_wrong():
    hi = utils.process_results_hi
    assert hi(DOC, ["वह प्रतिदिन $१८ कमाती है।"])["exact_match"] == 1.0
    assert hi(DOC, ["वह प्रतिदिन 20 कमाती है।"])["exact_match"] == 0.0


def test_script_fidelity():
    assert utils.script_fidelity("वह प्रतिदिन अठारह डॉलर कमाती है", "hi") == 1.0
    assert utils.script_fidelity("She makes eighteen dollars per day", "hi") == 0.0
    # Formulas and single-letter variables do not count against an in-language answer.
    assert utils.script_fidelity("बल $F = m \\times a$ होता है, जहाँ m द्रव्यमान है", "hi") == 1.0
    assert utils.script_fidelity("She makes 18 dollars", "en") == 1.0
    mixed = utils.script_fidelity("वह कमाती है eighteen dollars", "hi")
    assert 0.2 < mixed < 0.8


def test_milu_target():
    assert utils.milu_target({"target": "option1"}) == 0
    assert utils.milu_target({"target": "option4"}) == 3


def test_arc_target():
    doc = {"answerKey": "C", "choices": {"label": ["A", "B", "C", "D"], "text": ["", "", "", ""]}}
    assert utils.arc_target(doc) == 2
