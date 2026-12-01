from dataclasses import dataclass


@dataclass(frozen=True)
class StyleProfile:
    formality: int = 50
    verbosity: int = 50
    technical_depth: int = 50

    def __post_init__(self):
        for name, value in vars(self).items():
            if type(value) is not int or not 0 <= value <= 100:
                raise ValueError(
                    f"{name} must be an integer from 0 to 100"
                )


STYLE_DIMENSIONS = {
    "formality": [
        "Use casual, everyday language.",
        "Use a natural, conversational tone.",
        "Use neutral, professional language.",
        "Use formal, polished language.",
        "Use highly formal, academic language.",
    ],
    "verbosity": [
        "Answer in at most two sentences and "
        "approximately 40 words or fewer.",

        "Answer in one short paragraph of "
        "approximately 60-100 words.",

        "Provide a moderately detailed response "
        "of approximately 120-180 words.",

        "Provide a thorough explanation "
        "of approximately 200-300 words.",

        "Provide a comprehensive explanation "
        "of approximately 300-450 words.",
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