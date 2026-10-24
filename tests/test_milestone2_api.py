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


def test_missing_instructional_challenge_returns_not_found() -> None:
    response = client.get("/api/instructional-challenges/999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Instructional challenge not found"
