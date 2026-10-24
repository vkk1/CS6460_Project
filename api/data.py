"""Predetermined DebugLab learning content.

Content lives outside route and presentation logic so later milestones can add
questions without duplicating application behavior.
"""

from .models import (
    AnswerChoice,
    AssessmentPhase,
    AssessmentQuestion,
    ChallengeFeedback,
    DebuggingChallenge,
    ErrorCategory,
    InstructionalChallenge,
    InstructionalFeedback,
    ResponseComponent,
    ResponseDimension,
    SupportLevel,
)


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


def _component(
    dimension: ResponseDimension,
    prompt: str,
    correct_answer: str,
    choices: tuple[tuple[str, str], ...],
) -> ResponseComponent:
    """Build a response component while keeping content records readable."""

    return ResponseComponent(
        dimension=dimension,
        prompt=prompt,
        choices=tuple(AnswerChoice(id=choice_id, label=label) for choice_id, label in choices),
        correct_answer=correct_answer,
    )


ASSESSMENTS: dict[AssessmentPhase, tuple[AssessmentQuestion, ...]] = {
    AssessmentPhase.PRE: (
        AssessmentQuestion(
            id="pre-1",
            phase=AssessmentPhase.PRE,
            title="Read the function header",
            category=ErrorCategory.SYNTAX,
            code="""def greet(name)\n    print(\"Hello,\", name)\n\ngreet(\"Maya\")""",
            components=(
                _component(
                    ResponseDimension.IDENTIFY,
                    "What is the source of the problem?",
                    "missing-colon",
                    (
                        ("missing-colon", "The function header is missing required punctuation."),
                        ("unknown-name", "The name parameter has not been defined."),
                        ("wrong-output", "The print statement uses the wrong value."),
                    ),
                ),
                _component(
                    ResponseDimension.EXPLAIN,
                    "Why does the problem occur?",
                    "cannot-parse-header",
                    (
                        ("cannot-parse-header", "Python cannot parse the function block header as written."),
                        ("call-before-definition", "The function is called before Python creates it."),
                        ("print-two-values", "print cannot display two values in one call."),
                    ),
                ),
                _component(
                    ResponseDimension.CORRECT,
                    "Which correction is appropriate?",
                    "add-colon",
                    (
                        ("add-colon", "Add a colon after def greet(name)."),
                        ("quote-name", "Put quotation marks around name in the function header."),
                        ("remove-argument", "Remove name from the call to greet."),
                    ),
                ),
            ),
        ),
        AssessmentQuestion(
            id="pre-2",
            phase=AssessmentPhase.PRE,
            title="Calculate an average",
            category=ErrorCategory.RUNTIME,
            code="""scores = []\ntotal = sum(scores)\ncount = len(scores)\naverage = total / count\nprint(average)""",
            components=(
                _component(
                    ResponseDimension.IDENTIFY,
                    "What happens when this program runs?",
                    "zero-division",
                    (
                        ("zero-division", "It raises an error when calculating the average."),
                        ("syntax-error", "It fails to parse the assignment to average."),
                        ("prints-zero", "It prints 0 because the list is empty."),
                    ),
                ),
                _component(
                    ResponseDimension.EXPLAIN,
                    "Why does that happen?",
                    "zero-denominator",
                    (
                        ("zero-denominator", "The empty list makes count zero, which is used as the denominator."),
                        ("sum-empty-invalid", "sum cannot accept an empty list."),
                        ("average-reserved", "average is a reserved Python name."),
                    ),
                ),
                _component(
                    ResponseDimension.CORRECT,
                    "Which correction handles the empty-list case?",
                    "guard-empty",
                    (
                        ("guard-empty", "Check that count is greater than zero before dividing."),
                        ("add-one-total", "Add 1 to total before the division."),
                        ("string-count", "Convert count to a string before dividing."),
                    ),
                ),
            ),
        ),
        AssessmentQuestion(
            id="pre-3",
            phase=AssessmentPhase.PRE,
            title="Total every value",
            category=ErrorCategory.LOGICAL,
            code="""values = [4, 6, 8, 10]\ntotal = 0\n\nfor i in range(3):\n    total += values[i]\n\nprint(total)""",
            components=(
                _component(
                    ResponseDimension.IDENTIFY,
                    "Why is the displayed total incorrect?",
                    "short-range",
                    (
                        ("short-range", "The loop bound stops before the final list item."),
                        ("addition-runtime", "Adding list values raises a runtime error."),
                        ("total-uninitialized", "total is used before it has a value."),
                    ),
                ),
                _component(
                    ResponseDimension.EXPLAIN,
                    "What does the loop actually do?",
                    "visits-three",
                    (
                        ("visits-three", "It visits indices 0, 1, and 2, leaving index 3 out."),
                        ("visits-four", "It visits all four indices but skips the value 10 during addition."),
                        ("starts-one", "It begins at index 1, so the first value is omitted."),
                    ),
                ),
                _component(
                    ResponseDimension.CORRECT,
                    "Which correction totals all four values?",
                    "iterate-values",
                    (
                        ("iterate-values", "Iterate over every value directly and add it to total."),
                        ("start-total-four", "Initialize total to 4."),
                        ("subtract-one", "Use values[i - 1] inside the existing loop."),
                    ),
                ),
            ),
        ),
    ),
    AssessmentPhase.POST: (
        AssessmentQuestion(
            id="post-1",
            phase=AssessmentPhase.POST,
            title="Complete the function block",
            category=ErrorCategory.SYNTAX,
            code="""def double(number):\nreturn number * 2\n\nprint(double(5))""",
            components=(
                _component(
                    ResponseDimension.IDENTIFY,
                    "What is the source of the problem?",
                    "missing-indent",
                    (
                        ("missing-indent", "The return statement is not indented as the function body."),
                        ("multiply-string", "number is treated as text during multiplication."),
                        ("print-call", "A function call cannot appear inside print."),
                    ),
                ),
                _component(
                    ResponseDimension.EXPLAIN,
                    "Why does Python reject the program?",
                    "block-required",
                    (
                        ("block-required", "Python requires an indented block after a function header."),
                        ("return-outside-call", "return can only be used after the function is called."),
                        ("double-built-in", "double is a protected built-in function name."),
                    ),
                ),
                _component(
                    ResponseDimension.CORRECT,
                    "Which correction is appropriate?",
                    "indent-return",
                    (
                        ("indent-return", "Indent return number * 2 beneath the function header."),
                        ("remove-return", "Remove the return keyword."),
                        ("move-print", "Move the print call above the function definition."),
                    ),
                ),
            ),
        ),
        AssessmentQuestion(
            id="post-2",
            phase=AssessmentPhase.POST,
            title="Build a score message",
            category=ErrorCategory.RUNTIME,
            code="""name = \"Jordan\"\nscore = 8\nmessage = name + \" scored \" + score\nprint(message)""",
            components=(
                _component(
                    ResponseDimension.IDENTIFY,
                    "What happens while building message?",
                    "type-error",
                    (
                        ("type-error", "The program raises an error when combining incompatible types."),
                        ("name-error", "Python cannot find the name score."),
                        ("wrong-message", "The program runs but omits the score."),
                    ),
                ),
                _component(
                    ResponseDimension.EXPLAIN,
                    "Why does that happen?",
                    "string-plus-int",
                    (
                        ("string-plus-int", "The final + tries to concatenate a string and an integer."),
                        ("too-many-plus", "Python permits only one + operation per assignment."),
                        ("spaces-invalid", "Strings containing spaces cannot be concatenated."),
                    ),
                ),
                _component(
                    ResponseDimension.CORRECT,
                    "Which correction preserves the intended message?",
                    "convert-score",
                    (
                        ("convert-score", "Convert score to text or use a formatted string."),
                        ("divide-score", "Divide score by 1 before concatenating it."),
                        ("remove-name", "Remove name from the message."),
                    ),
                ),
            ),
        ),
        AssessmentQuestion(
            id="post-3",
            phase=AssessmentPhase.POST,
            title="Accumulate the prices",
            category=ErrorCategory.LOGICAL,
            code="""prices = [5, 7, 9]\ntotal = 0\n\nfor price in prices:\n    total = price\n\nprint(total)""",
            components=(
                _component(
                    ResponseDimension.IDENTIFY,
                    "Why does the program print only 9?",
                    "replaced-total",
                    (
                        ("replaced-total", "Each iteration replaces total instead of adding to it."),
                        ("loop-skips", "The loop skips the first two items."),
                        ("print-indented", "The print call is indented too far."),
                    ),
                ),
                _component(
                    ResponseDimension.EXPLAIN,
                    "What value remains after the loop?",
                    "last-value-remains",
                    (
                        ("last-value-remains", "The last assignment overwrites the earlier assignments, leaving 9."),
                        ("first-value-remains", "The first assignment ends the loop, leaving 5."),
                        ("list-remains", "The entire prices list is stored in total."),
                    ),
                ),
                _component(
                    ResponseDimension.CORRECT,
                    "Which change calculates the sum?",
                    "accumulate",
                    (
                        ("accumulate", "Change the update to total += price."),
                        ("reset-inside", "Move total = 0 inside the loop."),
                        ("reverse-list", "Iterate over the prices in reverse order."),
                    ),
                ),
            ),
        ),
    ),
}


INSTRUCTIONAL_CHALLENGES: dict[int, InstructionalChallenge] = {
    1: InstructionalChallenge(
        id=1,
        title="Trace the list indices",
        category=ErrorCategory.RUNTIME,
        code="""numbers = [1, 2, 3]\n\nfor i in range(4):\n    print(numbers[i])""",
        trace_prompt="Trace the program from the first iteration to the last.",
        components=(
            _component(
                ResponseDimension.IDENTIFY,
                "What happens when this program runs?",
                "index-error",
                (
                    ("syntax-error", "It fails before running because the loop syntax is invalid."),
                    ("index-error", "It prints three values, then tries an invalid list index."),
                    ("prints-all", "It prints every number and finishes successfully."),
                ),
            ),
        ),
        hints=(
            "Write down the values produced by range(4).",
            "Compare those values with the valid indices of a three-item list.",
        ),
        feedback=(
            InstructionalFeedback(
                dimension=ResponseDimension.IDENTIFY,
                choice_id="syntax-error",
                message="The program begins running, so trace each value assigned to i.",
            ),
            InstructionalFeedback(
                dimension=ResponseDimension.IDENTIFY,
                choice_id="prints-all",
                message="The first three iterations work. Check the final value from range(4).",
            ),
        ),
        explanation=(
            "range(4) produces 0, 1, 2, and 3, while the list has valid indices "
            "0 through 2. Accessing numbers[3] raises IndexError. Iterate over the "
            "list directly or use range(len(numbers))."
        ),
        support_level=SupportLevel.HIGH,
        scaffold_level=4,
    ),
    2: InstructionalChallenge(
        id=2,
        title="Repair the conditional header",
        category=ErrorCategory.SYNTAX,
        code="""temperature = 82\n\nif temperature > 80\n    print(\"It is hot outside.\")""",
        trace_prompt="First decide whether Python can begin executing this program.",
        components=(
            _component(
                ResponseDimension.IDENTIFY,
                "Where is the problem?",
                "if-header",
                (
                    ("if-header", "The if statement header is incomplete."),
                    ("temperature-name", "temperature is undefined."),
                    ("print-logic", "The print statement uses the wrong message."),
                ),
            ),
            _component(
                ResponseDimension.EXPLAIN,
                "Why does the program fail?",
                "parser-needs-colon",
                (
                    ("parser-needs-colon", "Python needs punctuation marking the start of the if block."),
                    ("comparison-crashes", "Numbers cannot be compared with the > operator."),
                    ("message-too-long", "The output string is too long for print."),
                ),
            ),
            _component(
                ResponseDimension.CORRECT,
                "How should the header be corrected?",
                "add-if-colon",
                (
                    ("add-if-colon", "Add a colon after temperature > 80."),
                    ("remove-if", "Remove the if keyword."),
                    ("quote-temperature", "Put quotation marks around temperature."),
                ),
            ),
        ),
        hints=(
            "Look at the end of the line that introduces the indented block.",
            "Compare the if header with the punctuation used after a function or loop header.",
        ),
        feedback=(
            InstructionalFeedback(dimension=ResponseDimension.IDENTIFY, choice_id="temperature-name", message="temperature receives a value on the first line. Inspect the structure of the if line."),
            InstructionalFeedback(dimension=ResponseDimension.IDENTIFY, choice_id="print-logic", message="Python reports the problem before it can decide whether to print anything."),
            InstructionalFeedback(dimension=ResponseDimension.EXPLAIN, choice_id="comparison-crashes", message="Python can compare two numbers with >. Focus on how an indented block is introduced."),
            InstructionalFeedback(dimension=ResponseDimension.EXPLAIN, choice_id="message-too-long", message="print accepts this text. The parser stops earlier, at the if header."),
            InstructionalFeedback(dimension=ResponseDimension.CORRECT, choice_id="remove-if", message="Removing the condition changes the intended behavior. Repair the block header instead."),
            InstructionalFeedback(dimension=ResponseDimension.CORRECT, choice_id="quote-temperature", message="Quoting temperature would compare text with a number and does not repair the header."),
        ),
        explanation="An if header must end with a colon before its indented block. Adding the colon lets Python parse and evaluate the condition.",
        support_level=SupportLevel.GUIDED,
        scaffold_level=3,
    ),
    3: InstructionalChallenge(
        id=3,
        title="Test the boundary value",
        category=ErrorCategory.LOGICAL,
        code="""score = 70\n\nif score > 70:\n    result = \"pass\"\nelse:\n    result = \"try again\"\n\nprint(result)""",
        trace_prompt="Trace the condition when score is exactly equal to the passing mark.",
        components=(
            _component(ResponseDimension.IDENTIFY, "Which part causes the incorrect result?", "boundary-operator", (("boundary-operator", "The comparison excludes the boundary value."), ("else-syntax", "The else block has invalid syntax."), ("print-location", "print is outside the conditional."))),
            _component(ResponseDimension.EXPLAIN, "Why does a score of 70 produce 'try again'?", "equal-is-false", (("equal-is-false", "70 > 70 is false, so execution follows the else branch."), ("strings-reversed", "Python automatically reverses the two result strings."), ("score-changes", "The comparison changes score to a smaller value."))),
            _component(ResponseDimension.CORRECT, "Which correction includes the passing boundary?", "greater-equal", (("greater-equal", "Use score >= 70."), ("lower-threshold", "Use score > 69 only for this example."), ("remove-else", "Remove the else block."))),
        ),
        hints=("Evaluate the expression 70 > 70 without skipping directly to the branches.",),
        feedback=(
            InstructionalFeedback(dimension=ResponseDimension.IDENTIFY, choice_id="else-syntax", message="The else block is valid and runs. Reconsider which values satisfy the comparison."),
            InstructionalFeedback(dimension=ResponseDimension.IDENTIFY, choice_id="print-location", message="Printing after the conditional correctly displays whichever result was selected."),
            InstructionalFeedback(dimension=ResponseDimension.EXPLAIN, choice_id="strings-reversed", message="The strings stay unchanged. Trace the truth value of the condition."),
            InstructionalFeedback(dimension=ResponseDimension.EXPLAIN, choice_id="score-changes", message="A comparison reads score but does not modify it."),
            InstructionalFeedback(dimension=ResponseDimension.CORRECT, choice_id="lower-threshold", message="That happens to include integers at 70, but it hides the intended boundary rule."),
            InstructionalFeedback(dimension=ResponseDimension.CORRECT, choice_id="remove-else", message="Removing else does not make equality satisfy the pass condition."),
        ),
        explanation="The > operator excludes equality, so 70 follows the else branch. Using >= expresses that 70 and every higher score pass.",
        support_level=SupportLevel.REDUCED,
        scaffold_level=2,
    ),
    4: InstructionalChallenge(
        id=4,
        title="Find the premature return",
        category=ErrorCategory.LOGICAL,
        code="""def contains_even(values):\n    for value in values:\n        if value % 2 == 0:\n            return True\n        return False\n\nprint(contains_even([3, 8, 11]))""",
        trace_prompt="Track how many list values the function examines before it returns.",
        components=(
            _component(ResponseDimension.IDENTIFY, "Identify the source of the incorrect False result.", "early-return", (("early-return", "The failure return is placed inside the loop."), ("modulo-wrong", "Modulo cannot identify even numbers."), ("call-syntax", "The list argument is invalid syntax."))),
            _component(ResponseDimension.EXPLAIN, "Explain the observed behavior.", "stops-after-first", (("stops-after-first", "The first odd value reaches return False, ending the function before 8 is checked."), ("eight-odd", "Python treats 8 as odd in a list."), ("loop-reverses", "The loop checks the list in reverse order."))),
            _component(ResponseDimension.CORRECT, "Choose the correction that checks the entire list.", "move-false-return", (("move-false-return", "Move return False after the loop."), ("return-true-first", "Place return True before the if statement."), ("remove-true", "Remove return True from the even-number branch."))),
        ),
        hints=("A return statement ends the entire function, not just the current iteration.",),
        feedback=(
            InstructionalFeedback(dimension=ResponseDimension.IDENTIFY, choice_id="modulo-wrong", message="For integers, a remainder of zero correctly identifies even values. Trace control flow instead."),
            InstructionalFeedback(dimension=ResponseDimension.IDENTIFY, choice_id="call-syntax", message="The function call and list literal are valid. Inspect where the function exits."),
            InstructionalFeedback(dimension=ResponseDimension.EXPLAIN, choice_id="eight-odd", message="8 is even, but determine whether execution ever reaches it."),
            InstructionalFeedback(dimension=ResponseDimension.EXPLAIN, choice_id="loop-reverses", message="A for loop visits this list from left to right unless told otherwise."),
            InstructionalFeedback(dimension=ResponseDimension.CORRECT, choice_id="return-true-first", message="That would report True without checking any value."),
            InstructionalFeedback(dimension=ResponseDimension.CORRECT, choice_id="remove-true", message="The function still needs to stop successfully when it finds an even value."),
        ),
        explanation="The first item, 3, is odd, so return False ends the function during the first iteration. Placing return False after the loop allows every value to be checked first.",
        support_level=SupportLevel.MINIMAL,
        scaffold_level=1,
    ),
}
