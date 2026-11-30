from dataclasses import dataclass


@dataclass(frozen=True)
class StyleProfile:
    formality: int = 50
    verbosity: int = 50
    technical_depth: int = 50

    def __post_init__(self):
        for name, value in vars(self).items():
            if not isinstance(value, int) or not 0 <= value <= 100:
                raise ValueError(f"{name} must be an integer from 0 to 100")


STYLE_DIMENSIONS = {
    "formality": [
        "Use casual, everyday language.",
        "Use a natural, conversational tone.",
        "Use neutral, professional language.",
        "Use formal, polished language.",
        "Use highly formal, academic language.",
    ],
    "verbosity": [
        "Limit the response to essential information.",
        "Keep the response brief.",
        "Provide a moderately detailed response.",
        "Provide a thorough explanation.",
        "Provide a comprehensive explanation with relevant details.",
    ],
    "technical_depth": [
        "Explain intuitively without jargon.",
        "Use beginner-friendly explanations.",
        "Assume general subject familiarity.",
        "Use domain-specific technical terminology.",
        "Assume expert knowledge and provide technical precision.",
    ],
}


def compile_style(profile: StyleProfile) -> str:
    instructions = [
        "Follow these communication preferences:"
    ]

    for dimension, descriptions in STYLE_DIMENSIONS.items():
        value = getattr(profile, dimension)
        level = min(value // 20, 4)
        instructions.append(descriptions[level])

    instructions.append(
        "Maintain factual accuracy and preserve the user's intent. "
        "Do not omit essential information to satisfy style preferences."
    )

    return "\n".join(instructions)


if __name__ == "__main__":
    profile = StyleProfile(
        formality=10,
        verbosity=10,
        technical_depth=10,
    )

    print(compile_style(profile))
