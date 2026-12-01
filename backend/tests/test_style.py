import pytest

from app.style import StyleProfile, compile_style


def test_default_profile():
    profile = StyleProfile()

    assert profile.formality == 50
    assert profile.verbosity == 50
    assert profile.technical_depth == 50


@pytest.mark.parametrize("value", [-1, 101, 25.5, "50", True])
def test_invalid_profile(value):
    with pytest.raises(ValueError):
        StyleProfile(verbosity=value)


@pytest.mark.parametrize(
    "level, expected",
    [
        (0, "40 words or fewer"),
        (25, "60-100 words"),
        (50, "120-180 words"),
        (75, "200-300 words"),
        (100, "300-450 words"),
    ],
)
def test_verbosity_mapping(level, expected):
    profile = StyleProfile(verbosity=level)
    assert expected in compile_style(profile)


def test_formality_mapping():
    casual = compile_style(StyleProfile(formality=0))
    formal = compile_style(StyleProfile(formality=100))

    assert "casual, everyday language" in casual
    assert "highly formal, academic language" in formal


def test_technical_depth_mapping():
    beginner = compile_style(
        StyleProfile(technical_depth=0)
    )
    expert = compile_style(
        StyleProfile(technical_depth=100)
    )

    assert "without jargon" in beginner
    assert "expert knowledge" in expert


def test_deterministic_compilation():
    profile = StyleProfile(
        formality=25,
        verbosity=50,
        technical_depth=75,
    )

    assert compile_style(profile) == compile_style(profile)


def test_attribute_independence():
    low = compile_style(
        StyleProfile(verbosity=0)
    ).splitlines()

    high = compile_style(
        StyleProfile(verbosity=100)
    ).splitlines()

    changed = [
        i for i, (a, b) in enumerate(zip(low, high))
        if a != b
    ]

    assert len(low) == len(high)
    assert changed == [2]


def test_content_integrity_instruction():
    instructions = compile_style(StyleProfile())

    assert "Maintain factual accuracy" in instructions
    assert "preserve the user's intent" in instructions