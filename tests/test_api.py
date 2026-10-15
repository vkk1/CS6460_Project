"""Milestone 1 API contract tests."""

from fastapi.testclient import TestClient

from api.index import app


client = TestClient(app)


def test_health_endpoint() -> None:
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok", "service": "debuglab-api"}


def test_challenge_is_learner_safe() -> None:
    response = client.get("/api/challenges/1")

    assert response.status_code == 200
    payload = response.json()
    assert payload["title"] == "Trace the list indices"
    assert len(payload["choices"]) == 3
    assert len(payload["hints"]) == 2
    assert not {
        "category",
        "correct_answer",
        "incorrect_feedback",
        "explanation",
    }.intersection(payload)


def test_incorrect_answer_returns_guidance_without_solution() -> None:
    response = client.post(
        "/api/challenges/1/evaluate",
        json={"choice_id": "prints-all"},
    )

    assert response.status_code == 200
    payload = response.json()
    assert payload["correct"] is False
    assert payload["feedback"]
    assert payload["explanation"] is None
    assert payload["category"] is None


def test_correct_answer_returns_explanation() -> None:
    response = client.post(
        "/api/challenges/1/evaluate",
        json={"choice_id": "index-error"},
    )

    assert response.status_code == 200
    payload = response.json()
    assert payload["correct"] is True
    assert "IndexError" in payload["explanation"]
    assert payload["category"] == "runtime"


def test_invalid_choice_is_rejected() -> None:
    response = client.post(
        "/api/challenges/1/evaluate",
        json={"choice_id": "not-a-choice"},
    )

    assert response.status_code == 400
    assert response.json()["detail"] == "Choice is not valid for this challenge"


def test_missing_challenge_returns_not_found() -> None:
    response = client.get("/api/challenges/999")

    assert response.status_code == 404
    assert response.json()["detail"] == "Challenge not found"
