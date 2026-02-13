from __future__ import annotations

import re
import time
from collections import defaultdict, deque
from typing import Deque, Dict, List, Sequence

from app.models.schemas import AssessmentQuestion, StageInfo


STAGES: List[StageInfo] = [
    StageInfo(
        id="welcome",
        order=1,
        title_en="Welcome",
        title_hi="Swagat",
        description_en="Meet your AI mentor and learn what this module is about.",
        description_hi="Apne AI mentor se milo aur module ka goal samjho.",
    ),
    StageInfo(
        id="before_assessment",
        order=2,
        title_en="Before Assessment",
        title_hi="Pehle Wala Assessment",
        description_en="A quick pre-check on automation vs AI concepts.",
        description_hi="Automation aur AI ke concepts par ek chhota pre-check.",
    ),
    StageInfo(
        id="socratic_chat",
        order=3,
        title_en="Socratic Chat",
        title_hi="Socratic Chat",
        description_en="Guided Q&A where the mentor asks probing questions.",
        description_hi="Guided Q&A jahan mentor probing questions poochta hai.",
    ),
    StageInfo(
        id="logic_sandbox",
        order=4,
        title_en="Logic Sandbox",
        title_hi="Logic Sandbox",
        description_en="Interactive game with sensor choices and reasoning.",
        description_hi="Sensor choices aur reasoning ke saath interactive game.",
    ),
    StageInfo(
        id="after_assessment",
        order=5,
        title_en="After Assessment",
        title_hi="Baad Wala Assessment",
        description_en="Post-check to measure growth and understanding.",
        description_hi="Learning growth measure karne ke liye post-check.",
    ),
]


ASSESSMENT_QUESTIONS: List[AssessmentQuestion] = [
    AssessmentQuestion(
        id="q1",
        text_en="Which statement best describes automation?",
        text_hi="Automation ko kaunsi line best describe karti hai?",
        options_en=["Learns from new data", "Follows fixed rules", "Always uses cameras", "Can think like humans"],
        options_hi=["Naye data se seekhta hai", "Fixed rules follow karta hai", "Hamesha camera use karta hai", "Insaan ki tarah sochta hai"],
        answer_index=1,
        explanation_en="Automation follows predefined steps.",
        explanation_hi="Automation predefined steps follow karta hai.",
    ),
    AssessmentQuestion(
        id="q2",
        text_en="A traffic light changing every 60 seconds is mostly:",
        text_hi="Jo traffic light har 60 second me badalta hai wo mostly kya hai?",
        options_en=["AI", "Automation", "Both", "None"],
        options_hi=["AI", "Automation", "Dono", "Koi nahi"],
        answer_index=1,
        explanation_en="It is rule-based timing, so automation.",
        explanation_hi="Ye rule-based timing hai, isliye automation.",
    ),
    AssessmentQuestion(
        id="q3",
        text_en="An app that predicts traffic from past data is:",
        text_hi="Jo app past data se traffic predict karti hai wo kya hai?",
        options_en=["AI", "Automation", "Manual process", "Random process"],
        options_hi=["AI", "Automation", "Manual process", "Random process"],
        answer_index=0,
        explanation_en="Prediction from historical data is AI behavior.",
        explanation_hi="Historical data se prediction AI behavior hai.",
    ),
    AssessmentQuestion(
        id="q4",
        text_en="UPI fraud detection that improves with new cases is:",
        text_hi="UPI fraud detection jo naye cases se improve hota hai wo:",
        options_en=["AI", "Automation", "Spreadsheet", "Timer"],
        options_hi=["AI", "Automation", "Spreadsheet", "Timer"],
        answer_index=0,
        explanation_en="Learning from new patterns is AI.",
        explanation_hi="Naye patterns se seekhna AI hai.",
    ),
    AssessmentQuestion(
        id="q5",
        text_en="Why is data quality important for AI?",
        text_hi="AI ke liye data quality kyu important hai?",
        options_en=["Only for color themes", "Bad data can lead to wrong predictions", "To reduce internet bill", "It is not important"],
        options_hi=["Sirf color themes ke liye", "Galat data se wrong prediction ho sakta hai", "Internet bill kam karne ke liye", "Important nahi hai"],
        answer_index=1,
        explanation_en="AI decisions depend heavily on data quality.",
        explanation_hi="AI decisions data quality par depend karte hain.",
    ),
    AssessmentQuestion(
        id="q6",
        text_en="Which is an ethical concern in AI?",
        text_hi="AI me kaunsi ethical concern hoti hai?",
        options_en=["Bias in decisions", "Using notebook", "Charging battery", "Using keyboard"],
        options_hi=["Decision me bias", "Notebook use karna", "Battery charge karna", "Keyboard use karna"],
        answer_index=0,
        explanation_en="Bias can unfairly affect people.",
        explanation_hi="Bias logon ke saath unfair behavior kar sakta hai.",
    ),
    AssessmentQuestion(
        id="q7",
        text_en="A school bell app set for 8:00 AM daily is:",
        text_hi="School bell app jo daily 8:00 AM pe set hai wo kya hai?",
        options_en=["AI", "Automation", "Neural network", "Machine vision"],
        options_hi=["AI", "Automation", "Neural network", "Machine vision"],
        answer_index=1,
        explanation_en="It follows a fixed schedule, so automation.",
        explanation_hi="Ye fixed schedule follow karta hai, isliye automation.",
    ),
    AssessmentQuestion(
        id="q8",
        text_en="Best way to identify AI behavior:",
        text_hi="AI behavior ko identify karne ka best tarika kya hai?",
        options_en=["Check if it learns/adapts from data", "Check if it has a screen", "Check if it is expensive", "Check if it is fast"],
        options_hi=["Dekho kya wo data se seekh/adapt karta hai", "Dekho usme screen hai", "Dekho wo mehenga hai", "Dekho wo fast hai"],
        answer_index=0,
        explanation_en="Learning and adaptation are key AI signals.",
        explanation_hi="Learning aur adaptation AI ke key signals hain.",
    ),
]


GAME_SCENARIOS: Dict[str, Dict[str, object]] = {
    "smart-classroom-1": {
        "title_en": "Smart Classroom Setup",
        "title_hi": "Smart Classroom Setup",
        "good_sensors": {"camera", "microphone", "temperature_sensor"},
    },
    "traffic-management-1": {
        "title_en": "City Traffic Management",
        "title_hi": "City Traffic Management",
        "good_sensors": {"camera", "vehicle_counter", "gps_feed"},
    },
}


def get_stages() -> List[StageInfo]:
    return STAGES


def get_assessment_questions() -> List[AssessmentQuestion]:
    return ASSESSMENT_QUESTIONS


def score_assessment(answers: Dict[str, int]) -> float:
    questions = {q.id: q for q in ASSESSMENT_QUESTIONS}
    if not answers:
        return 0.0
    correct = 0
    for q_id, selected_index in answers.items():
        question = questions.get(q_id)
        if question and question.answer_index == selected_index:
            correct += 1
    return round((correct / len(ASSESSMENT_QUESTIONS)) * 100, 2)


def evaluate_game_submission(scenario_id: str, selected_sensors: Sequence[str]) -> Dict[str, object]:
    scenario = GAME_SCENARIOS.get(scenario_id)
    if not scenario:
        return {
            "score": 0.0,
            "feedback_en": "Scenario not found.",
            "feedback_hi": "Scenario nahi mila.",
        }

    expected = set(scenario["good_sensors"])
    selected = set(selected_sensors)
    if not expected:
        score = 0.0
    else:
        score = round((len(expected.intersection(selected)) / len(expected)) * 100, 2)
    feedback_en = (
        "Strong choice. These sensors provide useful real-time data for AI decisions."
        if score >= 70
        else "Some sensors help, but you are missing key data signals for AI reasoning."
    )
    feedback_hi = (
        "Achha choice. Ye sensors AI decision ke liye useful real-time data dete hain."
        if score >= 70
        else "Kuch sensors useful hain, lekin AI reasoning ke liye key signals miss ho rahe hain."
    )
    return {"score": score, "feedback_en": feedback_en, "feedback_hi": feedback_hi}


def compute_inquiry_metrics(messages: Sequence[str]) -> Dict[str, float]:
    student_questions = 0
    total_words = 0
    for message in messages:
        total_words += len(message.split())
        student_questions += message.count("?")
        if re.search(r"\b(why|how|what|can|could|should)\b", message.lower()):
            student_questions += 1
    turns = len(messages)
    response_depth = round(total_words / turns, 2) if turns else 0.0
    inquiry_rate = round(student_questions / turns, 2) if turns else 0.0
    engagement = min(100.0, round((inquiry_rate * 30) + (response_depth * 2.2), 2))
    return {
        "student_question_count": float(student_questions),
        "response_depth": response_depth,
        "inquiry_rate": inquiry_rate,
        "engagement_score": engagement,
    }


class ChatRateLimiter:
    def __init__(self, max_per_minute: int = 12) -> None:
        self.max_per_minute = max_per_minute
        self._events: Dict[str, Deque[float]] = defaultdict(deque)

    def check(self, key: str) -> bool:
        now = time.time()
        window = self._events[key]
        while window and now - window[0] > 60:
            window.popleft()
        if len(window) >= self.max_per_minute:
            return False
        window.append(now)
        return True
