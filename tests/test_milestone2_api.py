"""Milestone 2 content and API contract tests."""

from fastapi.testclient import TestClient

from api.data import ASSESSMENTS, INSTRUCTIONAL_CHALLENGES
from api.index import app
from api.models import AssessmentPhase, ErrorCategory


client = TestClient(app)


def _assessment_payload(phase: AssessmentPhase, *, correct: bool) -> dict:
    responses = []
    for question in ASSESSMENTS[phase]:
        answers = []
        for component in question.components:
            choice_id = component.correct_answer
            if not correct:
                choice_id = next(
                    choice.id
                    for choice in component.choices
                    if choice.id != component.correct_answer
                )
            answers.append(
                {"dimension": component.dimension.value, "choice_id": choice_id}
            )
        responses.append({"question_id": question.id, "answers": answers})
    return {"phase": phase.value, "responses": responses}


def _instructional_payload(challenge_id: int, *, correct: bool) -> dict:
    answers = []
    for component in INSTRUCTIONAL_CHALLENGES[challenge_id].components:
        choice_id = component.correct_answer
        if not correct:
            choice_id = next(
                choice.id
                for choice in component.choices
                if choice.id != component.correct_answer
            )
        answers.append({"dimension": component.dimension.value, "choice_id": choice_id})
    return {"answers": answers}


def test_assessments_contain_three_safe_questions_per_phase() -> None:
    for phase in AssessmentPhase:
        response = client.get(f"/api/assessments/{phase.value}")

        assert response.status_code == 200
        payload = response.json()
        assert len(payload) == 3
        assert all(len(question["components"]) == 3 for question in payload)
        assert all("category" not in question for question in payload)
        assert all(
            "correct_answer" not in component
            for question in payload
            for component in question["components"]
        )


def test_each_assessment_covers_all_error_categories() -> None:
    expected = set(ErrorCategory)

    assert all(
        {question.category for question in ASSESSMENTS[phase]} == expected
        for phase in AssessmentPhase
    )


def test_assessment_scoring_supports_zero_and_nine_points() -> None:
    perfect = client.post(
        "/api/assessments/pre/evaluate",
        json=_assessment_payload(AssessmentPhase.PRE, correct=True),
    )
    zero = client.post(
        "/api/assessments/post/evaluate",
        json=_assessment_payload(AssessmentPhase.POST, correct=False),
    )

    assert perfect.status_code == 200
    assert perfect.json()["score"] == 9
    assert perfect.json()["maximum_score"] == 9
    assert zero.status_code == 200
    assert zero.json()["score"] == 0


def test_assessment_scoring_awards_partial_credit_by_dimension() -> None:
    payload = _assessment_payload(AssessmentPhase.PRE, correct=True)
    payload["responses"][0]["answers"][0]["choice_id"] = "unknown-name"
    payload["responses"][1]["answers"][1]["choice_id"] = "sum-empty-invalid"
    payload["responses"][2]["answers"][2]["choice_id"] = "start-total-four"

    response = client.post("/api/assessments/pre/evaluate", json=payload)

    assert response.status_code == 200
    assert response.json()["score"] == 6
    assert [item["points"] for item in response.json()["question_scores"]] == [2, 2, 2]


def test_every_assessment_score_from_zero_through_nine_is_reachable() -> None:
    for phase in AssessmentPhase:
        questions = ASSESSMENTS[phase]
        for expected_score in range(10):
            payload = _assessment_payload(phase, correct=False)
            answer_index = 0
            for question_index, question in enumerate(questions):
                for component_index, component in enumerate(question.components):
                    if answer_index < expected_score:
                        payload["responses"][question_index]["answers"][component_index][
                            "choice_id"
                        ] = component.correct_answer
                    answer_index += 1

            response = client.post(
                f"/api/assessments/{phase.value}/evaluate",
                json=payload,
            )

            assert response.status_code == 200
            result = response.json()
            assert result["score"] == expected_score
            assert result["maximum_score"] == 9
            assert sum(item["points"] for item in result["question_scores"]) == (
                expected_score
            )


def test_assessment_rejects_an_unknown_choice() -> None:
    payload = _assessment_payload(AssessmentPhase.PRE, correct=True)
    payload["responses"][0]["answers"][0]["choice_id"] = "not-a-choice"

    response = client.post("/api/assessments/pre/evaluate", json=payload)

    assert response.status_code == 400
    assert response.json()["detail"] == "Choice is not valid for pre-1"


def test_assessment_rejects_duplicate_or_incomplete_question_sets() -> None:
    payload = _assessment_payload(AssessmentPhase.PRE, correct=True)
    payload["responses"][2] = payload["responses"][1]

    duplicate_response = client.post("/api/assessments/pre/evaluate", json=payload)

    assert duplicate_response.status_code == 422

    incomplete_payload = _assessment_payload(AssessmentPhase.PRE, correct=True)
    incomplete_payload["responses"] = incomplete_payload["responses"][:2]
    incomplete_response = client.post(
        "/api/assessments/pre/evaluate",
        json=incomplete_payload,
    )

    assert incomplete_response.status_code == 422


def test_assessment_rejects_a_phase_mismatch() -> None:
    payload = _assessment_payload(AssessmentPhase.PRE, correct=True)

    response = client.post("/api/assessments/post/evaluate", json=payload)

    assert response.status_code == 400
    assert response.json()["detail"] == "Assessment phase does not match request"


def test_instructional_sequence_has_decreasing_support() -> None:
    challenges = [INSTRUCTIONAL_CHALLENGES[index] for index in range(1, 5)]

    assert [challenge.scaffold_level for challenge in challenges] == [4, 3, 2, 1]
    assert [len(challenge.hints) for challenge in challenges] == [2, 2, 1, 1]
    assert {challenge.category for challenge in challenges} == set(ErrorCategory)


def test_every_instructional_distractor_has_targeted_feedback() -> None:
    for challenge in INSTRUCTIONAL_CHALLENGES.values():
        feedback_keys = {
            (item.dimension, item.choice_id) for item in challenge.feedback
        }
        expected_keys = {
            (component.dimension, choice.id)
            for component in challenge.components
            for choice in component.choices
            if choice.id != component.correct_answer
        }
        assert feedback_keys == expected_keys


def test_instructional_payload_is_learner_safe() -> None:
    response = client.get("/api/instructional-challenges/4")

    assert response.status_code == 200
    payload = response.json()
    assert payload["support_level"] == "minimal"
    assert "category" not in payload
    assert "explanation" not in payload
    assert "feedback" not in payload
    assert all("correct_answer" not in item for item in payload["components"])


def test_incorrect_instructional_response_returns_guidance_only() -> None:
    response = client.post(
        "/api/instructional-challenges/4/evaluate",
        json=_instructional_payload(4, correct=False),
    )

    assert response.status_code == 200
    payload = response.json()
    assert payload["correct"] is False
    assert payload["explanation"] is None
    assert payload["category"] is None
    assert all(item["feedback"] for item in payload["components"])


def test_correct_instructional_response_returns_final_explanation() -> None:
    response = client.post(
        "/api/instructional-challenges/4/evaluate",
        json=_instructional_payload(4, correct=True),
    )

    assert response.status_code == 200
    payload = response.json()
    assert payload["correct"] is True
    assert payload["category"] == "logical"
    assert "return False" in payload["explanation"]


def test_instructional_evaluation_rejects_missing_components_and_bad_choices() -> None:
    complete_payload = _instructional_payload(4, correct=True)
    missing_payload = {"answers": complete_payload["answers"][:2]}

    missing_response = client.post(
        "/api/instructional-challenges/4/evaluate",
        json=missing_payload,
    )
    assert missing_response.status_code == 400
    assert missing_response.json()["detail"] == (
        "Submission must answer every component in this challenge"
    )

    complete_payload["answers"][0]["choice_id"] = "not-a-choice"
    invalid_response = client.post(
        "/api/instructional-challenges/4/evaluate",
        json=complete_payload,
    )
    assert invalid_response.status_code == 400
    assert invalid_response.json()["detail"] == (
        "Choice is not valid for this instructional challenge"
    )


def test_pre_and_post_programs_are_distinct() -> None:
    pre_programs = {question.code for question in ASSESSMENTS[AssessmentPhase.PRE]}
    post_programs = {question.code for question in ASSESSMENTS[AssessmentPhase.POST]}

    assert pre_programs.isdisjoint(post_programs)


def test_missing_instructional_challenge_returns_not_found() -> None:
    response = client.get("/api/instructional-challenges/999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Instructional challenge not found"
