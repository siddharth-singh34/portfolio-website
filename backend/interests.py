import base64
import binascii
import hashlib
import json
import sqlite3
from contextlib import closing
from typing import Literal
from urllib.parse import urlsplit

from fastapi import APIRouter, Header, HTTPException, Response
from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


class Entry(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")

    id: str = Field(pattern=r"^[a-zA-Z0-9-]{1,64}$")
    category: Literal["sport", "team", "athlete", "anime", "character", "manga"]
    title: str = Field(min_length=1, max_length=200)
    sport: str = Field(default="", max_length=80)
    facts: str = Field(default="", max_length=2000)
    thoughts: str = Field(default="", max_length=5000)
    image: str = Field(default="", max_length=410000)
    source: str = Field(default="", max_length=2048)

    @field_validator("image")
    @classmethod
    def valid_image(cls, value):
        if not value:
            return value
        if value.startswith("data:image/webp;base64,"):
            try:
                data = base64.b64decode(value.split(",", 1)[1], validate=True)
            except (ValueError, binascii.Error):
                raise ValueError("Invalid image") from None
            if len(data) <= 300000 and data.startswith(b"RIFF") and data[8:12] == b"WEBP":
                return value
            raise ValueError("Upload a WebP image under 300 KB")
        url = urlsplit(value)
        if url.scheme != "https" or not url.hostname or url.username or url.password:
            raise ValueError("Image URLs must use HTTPS")
        if len(value) > 2048:
            raise ValueError("Image URL is too long")
        return value

    @field_validator("source")
    @classmethod
    def valid_source(cls, value):
        if value and (urlsplit(value).scheme != "https" or not urlsplit(value).hostname):
            raise ValueError("Source URLs must use HTTPS")
        return value

    @model_validator(mode="after")
    def valid_sport(self):
        if self.category in ("team", "athlete") and not self.sport:
            raise ValueError("Teams and athletes need a sport")
        return self


class Update(BaseModel):
    model_config = ConfigDict(extra="forbid")

    entries: list[Entry] = Field(max_length=80)
    revision: int = Field(ge=0)
    publish: bool = False

    @field_validator("entries")
    @classmethod
    def valid_entries(cls, entries):
        if len({entry.id for entry in entries}) != len(entries):
            raise ValueError("Entry IDs must be unique")
        for category in ("anime", "character", "manga"):
            if sum(entry.category == category for entry in entries) > 10:
                raise ValueError("Each ranked category is limited to ten entries")
        sports = [entry.title.casefold() for entry in entries if entry.category == "sport"]
        if len(set(sports)) != len(sports):
            raise ValueError("Sport names must be unique")
        if any(entry.sport.casefold() not in sports for entry in entries if entry.category in ("team", "athlete")):
            raise ValueError("Every team and athlete must refer to an existing sport")
        return entries


def interests_router(db_path, require_admin, writes_enabled):
    with closing(sqlite3.connect(db_path)) as conn:
        conn.execute(
            """CREATE TABLE IF NOT EXISTS interests (
                id INTEGER PRIMARY KEY CHECK(id = 1),
                draft TEXT NOT NULL,
                published TEXT NOT NULL,
                revision INTEGER NOT NULL
            )"""
        )
        conn.execute("INSERT OR IGNORE INTO interests VALUES (1, '[]', '[]', 0)")
        conn.commit()

    router = APIRouter()

    def read_published():
        with closing(sqlite3.connect(db_path)) as conn:
            row = conn.execute("SELECT published FROM interests WHERE id = 1").fetchone()
        return json.loads(row[0])

    @router.get("/interests")
    def published(response: Response):
        response.headers["Cache-Control"] = "no-store"
        entries = read_published()
        for entry in entries:
            image = entry.get("image", "")
            if image.startswith("data:"):
                digest = hashlib.sha256(image.encode()).hexdigest()[:16]
                entry["image"] = f'/interests/artwork/{entry["id"]}/{digest}'
        return entries

    @router.get("/interests/artwork/{entry_id}/{digest}")
    def artwork(entry_id: str, digest: str):
        for entry in read_published():
            image = entry.get("image", "")
            if entry["id"] == entry_id and image.startswith("data:"):
                if hashlib.sha256(image.encode()).hexdigest()[:16] == digest:
                    return Response(
                        base64.b64decode(image.split(",", 1)[1]),
                        media_type="image/webp",
                        headers={"Cache-Control": "public, max-age=3600", "X-Content-Type-Options": "nosniff"},
                    )
                break
        raise HTTPException(404, "Artwork not found")

    @router.get("/admin/interests")
    def draft(response: Response, authorization: str = Header(default="")):
        require_admin(authorization)
        response.headers["Cache-Control"] = "no-store"
        with closing(sqlite3.connect(db_path)) as conn:
            row = conn.execute("SELECT draft, revision FROM interests WHERE id = 1").fetchone()
        return {"entries": json.loads(row[0]), "revision": row[1]}

    @router.put("/admin/interests")
    def save(update: Update, authorization: str = Header(default="")):
        require_admin(authorization)
        if not writes_enabled:
            raise HTTPException(503, "Configure a private ADMIN_PASSWORD to edit Interests")
        data = json.dumps([entry.model_dump() for entry in update.entries])
        with closing(sqlite3.connect(db_path)) as conn:
            result = conn.execute(
                """UPDATE interests
                   SET draft = ?, published = CASE WHEN ? THEN ? ELSE published END,
                       revision = revision + 1
                   WHERE id = 1 AND revision = ?""",
                (data, update.publish, data, update.revision),
            )
            if not result.rowcount:
                raise HTTPException(409, "Another session saved changes. Reload before editing again.")
            conn.commit()
        return {"revision": update.revision + 1}

    return router
