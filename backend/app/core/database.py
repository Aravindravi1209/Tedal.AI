from __future__ import annotations

from typing import Optional

from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase

from app.core.config import Settings


class Database:
    def __init__(self, settings: Settings) -> None:
        self._settings = settings
        self.client: Optional[AsyncIOMotorClient] = None
        self.db: Optional[AsyncIOMotorDatabase] = None

    async def connect(self) -> None:
        if not self._settings.mongodb_uri:
            self.client = None
            self.db = None
            return
        self.client = AsyncIOMotorClient(self._settings.mongodb_uri)
        self.db = self.client[self._settings.mongodb_db_name]

    async def close(self) -> None:
        if self.client is not None:
            self.client.close()
