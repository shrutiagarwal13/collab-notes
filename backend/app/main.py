from fastapi import FastAPI
from pydantic import BaseModel
from typing import List
from uuid import uuid4
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Collab Notes - Minimal App")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"]
)

NOTES = {}

class NoteCreate(BaseModel):
    title: str
    content: str

class NoteRead(NoteCreate):
    id: str

@app.get('/health')
def health():
    return {"status": "OK"}

@app.post('/notes', response_model=NoteRead)
def create_note(payload: NoteCreate):
    note_id = str(uuid4())
    note = {"id": note_id, "title": payload.title, "content": payload.content}
    NOTES[note_id] = note
    return note

@app.get("/notes", response_model=List[NoteRead])
def get_notes():
    return list(NOTES.values())

@app.get("/notes/{note_id}", response_model=NoteRead)
def get_note(node_id: str):
    note = NOTES.get(node_id)
    if not note:
        return {}
    return note