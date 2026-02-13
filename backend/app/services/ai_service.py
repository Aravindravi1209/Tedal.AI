from __future__ import annotations

import re
from typing import List, Tuple

import httpx


class SocraticAIService:
    def __init__(
        self,
        provider: str,
        openai_api_key: str,
        model: str,
        ollama_base_url: str,
        ollama_api_key: str,
        ollama_model: str,
    ) -> None:
        self.provider = provider.lower()
        self.openai_api_key = openai_api_key
        self.model = model
        self.ollama_base_url = ollama_base_url.rstrip("/")
        self.ollama_api_key = ollama_api_key
        self.ollama_model = ollama_model
        self._emergent_available = self._check_emergent_available()

    def _check_emergent_available(self) -> bool:
        try:
            import emergentintegrations  # noqa: F401
            return True
        except Exception:
            return False

    def _build_prompt(self, student_message: str, language: str) -> str:
        bilingual_instruction = (
            "Respond in simple English with short Hindi support in brackets."
            if language == "hinglish"
            else "Respond in simple English."
        )
        return (
            "You are Tedal, a Socratic mentor for Class 6 CBSE students in India.\n"
            "Topic: Automation vs AI.\n"
            "Rules:\n"
            "1) Ask one probing question.\n"
            "2) Give one hint, not the final answer.\n"
            "3) Use Indian context like UPI, traffic systems, classrooms.\n"
            f"4) {bilingual_instruction}\n\n"
            f"Student message: {student_message}"
        )

    def active_provider(self) -> str:
        if self.provider == "ollama":
            return "ollama"
        if self.provider == "emergent" and self._emergent_available:
            return "emergent"
        if self.provider in {"openai", "emergent"} and self.openai_api_key:
            return "openai"
        return "fallback"

    async def generate_socratic_reply(self, student_message: str, language: str, history: List[dict]) -> Tuple[str, str]:
        prompt = self._build_prompt(student_message, language)
        if self.provider == "ollama":
            try:
                return await self._call_ollama(prompt), "ollama"
            except httpx.HTTPError:
                return self._fallback_reply(student_message, language), "fallback"
        if self.provider == "emergent" and self._emergent_available:
            try:
                return await self._call_emergent(prompt), "emergent"
            except Exception:
                pass
        if self.provider in {"openai", "emergent"} and self.openai_api_key:
            try:
                return await self._call_openai(prompt, history), "openai"
            except httpx.HTTPError:
                return self._fallback_reply(student_message, language), "fallback"
        return self._fallback_reply(student_message, language), "fallback"

    async def _call_emergent(self, prompt: str) -> str:
        # Best-effort integration path; falls back to OpenAI/fallback if unavailable.
        from emergentintegrations import llm  # type: ignore

        if hasattr(llm, "generate"):
            result = await llm.generate(prompt=prompt)
            if isinstance(result, str):
                return result
            if isinstance(result, dict) and "text" in result:
                return str(result["text"])
        raise RuntimeError("Emergent integration method unavailable")

    async def _call_openai(self, prompt: str, history: List[dict]) -> str:
        url = "https://api.openai.com/v1/chat/completions"
        messages = [
            {"role": "system", "content": "You are a patient Socratic mentor for Class 6 students."},
        ]
        for item in history[-8:]:
            role = "assistant" if item.get("role") == "mentor" else "user"
            messages.append({"role": role, "content": item.get("content", "")})
        messages.append({"role": "user", "content": prompt})

        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                url,
                headers={"Authorization": f"Bearer {self.openai_api_key}", "Content-Type": "application/json"},
                json={"model": self.model, "messages": messages, "temperature": 0.5},
            )
            response.raise_for_status()
            data = response.json()
            return data["choices"][0]["message"]["content"]

    async def _call_ollama(self, prompt: str) -> str:
        url = f"{self.ollama_base_url}/generate"
        headers = {"Content-Type": "application/json"}
        if self.ollama_api_key:
            headers["Authorization"] = f"Bearer {self.ollama_api_key}"
        body = {"model": self.ollama_model, "prompt": prompt, "stream": False}
        async with httpx.AsyncClient(timeout=45) as client:
            response = await client.post(url, headers=headers, json=body)
            response.raise_for_status()
            data = response.json()
            return data.get("response", "").strip()

    def _fallback_reply(self, student_message: str, language: str) -> str:
        text = student_message.lower()
        if any(token in text for token in ["traffic", "signal", "road"]):
            question_en = "If traffic flow changes suddenly, can fixed rules adapt or do we need learning from data?"
            question_hi = "Agar traffic achanak change ho, fixed rules adapt karenge ya data se learning chahiye?"
            hint_en = "Think about real-time camera data and pattern learning."
            hint_hi = "Real-time camera data aur pattern learning ke baare me socho."
        elif any(token in text for token in ["upi", "fraud", "payment", "bank"]):
            question_en = "How would a UPI system catch new fraud tricks it has never seen before?"
            question_hi = "UPI system naye fraud tricks ko kaise pakdega jo pehle kabhi nahi dekhe?"
            hint_en = "If it improves from new cases, that points to AI."
            hint_hi = "Agar system naye cases se improve kare, to AI ka signal hai."
        elif any(token in text for token in ["school", "class", "bell", "attendance"]):
            question_en = "A bell rings at 8:00 daily, but attendance risk prediction changes weekly. Which part learns?"
            question_hi = "Bell daily 8:00 pe baje, par attendance risk prediction weekly badle. Kaunsa part seekhta hai?"
            hint_en = "Schedule is automation; prediction is usually AI."
            hint_hi = "Schedule automation hota hai; prediction usually AI hota hai."
        else:
            question_en = "If the system gets new data tomorrow, will its output improve without manual rule edits?"
            question_hi = "Agar system ko kal naya data mile, kya output rule edit ke bina improve hoga?"
            hint_en = "Learning and adaptation indicate AI, fixed repetition indicates automation."
            hint_hi = "Learning aur adaptation AI dikhate hain, fixed repetition automation dikhata hai."

        if language == "hinglish":
            return f"{question_hi} [Hint: {hint_hi}]"
        return f"{question_en} Hint: {hint_en}"

    def evaluate_mastery(self, student_message: str, history: List[dict], inquiry_rate: float) -> Tuple[float, bool, str, str]:
        text = student_message.lower()
        student_turns = [item.get("content", "") for item in history if item.get("role") == "student"]

        concept_markers = [
            "fixed rule",
            "fixed rules",
            "automation",
            "learn",
            "learning",
            "adapt",
            "data",
            "pattern",
            "predict",
            "ai",
        ]
        marker_hits = sum(1 for marker in concept_markers if marker in text)
        contrast_signal = bool(re.search(r"\b(automation).*(ai)|(ai).*(automation)\b", text))
        example_signal = any(token in text for token in ["traffic", "upi", "school", "class", "fraud", "signal"])

        score = 0.2
        score += min(0.35, marker_hits * 0.05)
        score += 0.2 if contrast_signal else 0
        score += 0.15 if example_signal else 0
        score += min(0.15, inquiry_rate * 0.08)
        score += 0.1 if len(student_turns) >= 3 else 0
        mastery_score = round(min(1.0, score), 2)

        should_end = mastery_score >= 0.72 and len(student_turns) >= 3
        outcome_en = (
            "You can now explain that automation follows fixed rules while AI improves using data and patterns."
            if should_end
            else "You are improving. Try giving one clear example comparing fixed rules vs learning from data."
        )
        outcome_hi = (
            "Ab tum clear bol sakte ho: automation fixed rules follow karta hai, aur AI data/patterns se improve karta hai."
            if should_end
            else "Progress achha hai. Ek clear example do jahan fixed rules aur data se learning ka farq dikhe."
        )
        return mastery_score, should_end, outcome_en, outcome_hi
