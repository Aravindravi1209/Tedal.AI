from __future__ import annotations

import uuid
from collections import defaultdict
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from motor.motor_asyncio import AsyncIOMotorDatabase


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class TedalRepository:
    def __init__(self, db: Optional[AsyncIOMotorDatabase]) -> None:
        self.db = db
        self._users: Dict[str, Dict[str, Any]] = {}
        self._sessions: Dict[str, Dict[str, Any]] = {}
        self._assessments: Dict[str, Dict[str, Dict[str, Any]]] = defaultdict(dict)
        self._chat_messages: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
        self._game_feedback: Dict[str, Dict[str, Any]] = {}

    async def create_user(self, payload: Dict[str, Any]) -> Dict[str, Any]:
        payload = payload.copy()
        payload["student_id"] = str(uuid.uuid4())
        payload["created_at"] = now_iso()
        payload["current_stage"] = "welcome"
        payload["completed_stages"] = []
        payload["inquiry_rate"] = 0.0

        if self.db is not None:
            await self.db.users.insert_one(payload)
        self._users[payload["student_id"]] = payload
        return payload

    async def get_user(self, student_id: str) -> Optional[Dict[str, Any]]:
        if self.db is not None:
            user = await self.db.users.find_one({"student_id": student_id}, {"_id": 0})
            if user:
                self._users[student_id] = user
                return user
        return self._users.get(student_id)

    async def update_progress(self, student_id: str, stage: str, completed: bool) -> Optional[Dict[str, Any]]:
        user = await self.get_user(student_id)
        if not user:
            return None

        completed_stages = set(user.get("completed_stages", []))
        if completed:
            completed_stages.add(stage)
        user["completed_stages"] = list(completed_stages)
        user["current_stage"] = stage
        user["updated_at"] = now_iso()

        if self.db is not None:
            await self.db.users.update_one(
                {"student_id": student_id},
                {"$set": {"current_stage": stage, "completed_stages": user["completed_stages"], "updated_at": user["updated_at"]}},
            )
            await self.db.progress_events.insert_one(
                {
                    "student_id": student_id,
                    "stage": stage,
                    "completed": completed,
                    "created_at": now_iso(),
                }
            )
        self._users[student_id] = user
        return user

    async def create_or_get_session(self, student_id: str, session_id: Optional[str]) -> str:
        if session_id:
            return session_id
        new_id = str(uuid.uuid4())
        session_doc = {"session_id": new_id, "student_id": student_id, "created_at": now_iso()}
        if self.db is not None:
            await self.db.sessions.insert_one(session_doc)
        self._sessions[new_id] = session_doc
        return new_id

    async def save_assessment(self, student_id: str, assessment_type: str, payload: Dict[str, Any]) -> None:
        doc = payload.copy()
        doc["student_id"] = student_id
        doc["assessment_type"] = assessment_type
        doc["submitted_at"] = now_iso()
        if self.db is not None:
            await self.db.assessments.update_one(
                {"student_id": student_id, "assessment_type": assessment_type},
                {"$set": doc},
                upsert=True,
            )
        self._assessments[student_id][assessment_type] = doc

    async def get_assessment(self, student_id: str, assessment_type: str) -> Optional[Dict[str, Any]]:
        if self.db is not None:
            doc = await self.db.assessments.find_one(
                {"student_id": student_id, "assessment_type": assessment_type},
                {"_id": 0},
            )
            if doc:
                self._assessments[student_id][assessment_type] = doc
                return doc
        return self._assessments.get(student_id, {}).get(assessment_type)

    async def append_chat(self, session_id: str, role: str, content: str, language: str) -> None:
        doc = {"session_id": session_id, "role": role, "content": content, "language": language, "created_at": now_iso()}
        if self.db is not None:
            await self.db.chat_messages.insert_one(doc)
        self._chat_messages[session_id].append(doc)

    async def get_chat_history(self, session_id: str) -> List[Dict[str, Any]]:
        if self.db is not None:
            cursor = self.db.chat_messages.find({"session_id": session_id}, {"_id": 0}).sort("created_at", 1)
            docs = await cursor.to_list(length=300)
            if docs:
                self._chat_messages[session_id] = docs
                return docs
        return self._chat_messages.get(session_id, [])

    async def save_inquiry_rate(self, student_id: str, inquiry_rate: float) -> None:
        user = await self.get_user(student_id)
        if not user:
            return
        user["inquiry_rate"] = inquiry_rate
        if self.db is not None:
            await self.db.users.update_one({"student_id": student_id}, {"$set": {"inquiry_rate": inquiry_rate}})
        self._users[student_id] = user

    async def save_game_feedback(self, student_id: str, session_id: str, payload: Dict[str, Any]) -> None:
        doc = payload.copy()
        doc["student_id"] = student_id
        doc["session_id"] = session_id
        doc["created_at"] = now_iso()
        if self.db is not None:
            await self.db.game_interactions.insert_one(doc)
        self._game_feedback[f"{student_id}:{session_id}"] = doc

    async def get_latest_game_feedback(self, student_id: str, session_id: str) -> Optional[Dict[str, Any]]:
        key = f"{student_id}:{session_id}"
        if self.db is not None:
            doc = await self.db.game_interactions.find_one(
                {"student_id": student_id, "session_id": session_id},
                {"_id": 0},
                sort=[("created_at", -1)],
            )
            if doc:
                self._game_feedback[key] = doc
                return doc
        return self._game_feedback.get(key)
