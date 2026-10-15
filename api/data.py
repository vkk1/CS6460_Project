"""Predetermined DebugLab learning content.

Content lives outside route and presentation logic so later milestones can add
questions without duplicating application behavior.
"""

from .models import AnswerChoice, ChallengeFeedback, DebuggingChallenge, ErrorCategory


CHALLENGES: dict[int, DebuggingChallenge] = {
    1: DebuggingChallenge(
        id=1,
        title="Trace the list indices",
        category=ErrorCategory.RUNTIME,
        code="""numbers = [1, 2, 3]\n\nfor i in range(4):\n    print(numbers[i])""",
        prompt="What happens when this program runs?",
        choices=(
            AnswerChoice(
                id="syntax-error",
                label="It fails before running because the loop syntax is invalid.",
            ),
            AnswerChoice(
                id="index-error",
                label="It prints three values, then tries to access an invalid list index.",
            ),
            AnswerChoice(
                id="prints-all",
                label="It prints every number in the list and finishes successfully.",
            ),
        ),
        correct_answer="index-error",
        incorrect_feedback=(
            ChallengeFeedback(
                choice_id="syntax-error",
                message=(
                    "The program begins running, so the loop syntax is accepted. "
                    "Trace each value assigned to i instead."
                ),
            ),
            ChallengeFeedback(
                choice_id="prints-all",
                message=(
                    "The first three iterations do print values. Check whether every "
                    "value produced by range(4) is a valid index for this list."
                ),
            ),
        ),
        hints=(
            "Write down the values produced by range(4).",
            "Compare those values with the valid indices of a three-item list.",
        ),
        explanation=(
            "range(4) produces 0, 1, 2, and 3, but a three-item list has valid "
            "indices 0 through 2. Accessing numbers[3] raises IndexError. The loop "
            "can use range(len(numbers)) or iterate over numbers directly."
        ),
        scaffold_level=4,
    )
}
