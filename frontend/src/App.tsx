import React, { useState, useEffect } from "react";

type Note = { id: string; title: string; content: string };

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function fetchNotes() {
    try {
      const res = await fetch("http://localhost:8000/notes");
      if (!res.ok) throw new Error(`Failed to fetch notes: ${res.status}`);
      const data = await res.json();
      setNotes(data);
    } catch (err) {
      console.error(err);
      setError(String(err));
    }
  }

  useEffect(() => {
    fetchNotes();
  }, []);

  async function createNote(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("http://localhost:8000/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content }),
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Server error: ${res.status} ${errText}`);
      }

      const newNote: Note = await res.json();
      setNotes((prev) => [newNote, ...prev]);
      setTitle("");
      setContent("");
    } catch (err) {
      console.error("Network or JSON error:", err);
      setError(String(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: 20, fontFamily: "sans-serif" }}>
      <h1>Collab Notes - Minimal</h1>

      <form onSubmit={createNote} style={{ marginBottom: 20 }}>
        <div style={{ marginBottom: 8 }}>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            style={{ width: "100%", padding: 8 }}
            required
          />
        </div>

        <div style={{ marginBottom: 8 }}>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Content"
            style={{ width: "100%", padding: 8, minHeight: 80 }}
            required
          />
        </div>

        <div>
          <button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create"}
          </button>
        </div>

        {error && (
          <div style={{ marginTop: 12, color: "#b00020" }}>Error: {error}</div>
        )}
      </form>

      <h2>Notes</h2>
      <ul>
        {notes.map((n) => (
          <li key={n.id} style={{ marginBottom: 12 }}>
            <strong>{n.title}</strong>
            <p style={{ margin: 6 }}>{n.content}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
