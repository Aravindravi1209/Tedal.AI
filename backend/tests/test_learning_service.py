from app.services.learning_service import compute_inquiry_metrics, score_assessment


def test_score_assessment_returns_percentage():
    score = score_assessment({"q1": 1, "q2": 1, "q3": 0, "q4": 0, "q5": 1, "q6": 0, "q7": 1, "q8": 0})
    assert score == 100.0


def test_inquiry_metrics_counts_questions():
    metrics = compute_inquiry_metrics(["Why is this AI?", "It learns from data", "How does automation work?"])
    assert metrics["inquiry_rate"] > 0
    assert metrics["engagement_score"] > 0
