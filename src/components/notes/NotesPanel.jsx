import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { formatDateTime } from "../../lib/formatDate";

const NOTES_PAGE_SIZE = 5;

export default function NotesPanel({ client, onNotesCountChange, onError, isAdmin, onLoginClick }) {
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [notesError, setNotesError] = useState(null);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [notesLoading, setNotesLoading] = useState(false);

  async function fetchNotes(pageIdx = page) {
    setNotesLoading(true);
    const from = pageIdx * NOTES_PAGE_SIZE;
    const to = from + NOTES_PAGE_SIZE - 1;
    const { data, error, count } = await supabase
      .from("notes")
      .select("*", { count: "exact" })
      .eq("client_id", client.id)
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) {
      setNotesError("Не удалось загрузить заметки");
    } else {
      setNotesError(null);
      setNotes(data);
      setTotal(count ?? 0);
    }
    setNotesLoading(false);
  }

  // Сброс при смене клиента
  useEffect(() => {
    setPage(0);
    setText("");
    fetchNotes(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client.id]);

  async function addNote(e) {
    e.preventDefault();
    if (!text.trim() || submitting) return;
    const noteText = text.trim();
    setText("");
    setSubmitting(true);
    const { error } = await supabase.from("notes").insert({ client_id: client.id, text: noteText });
    setSubmitting(false);
    if (error) {
      onError?.("Не удалось добавить заметку", error.message || "Попробуйте ещё раз.");
      setText(noteText);
    } else {
      setPage(0);
      fetchNotes(0);
      onNotesCountChange(client.id, +1);
    }
  }

  async function deleteNote(id) {
    const { error } = await supabase.from("notes").delete().eq("id", id);
    if (error) {
      onError?.("Не удалось удалить заметку", error.message || "Попробуйте ещё раз.");
    } else {
      // если удалили последнюю на странице — уходим на предыдущую
      const nextPage = notes.length === 1 && page > 0 ? page - 1 : page;
      setPage(nextPage);
      fetchNotes(nextPage);
      onNotesCountChange(client.id, -1);
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / NOTES_PAGE_SIZE));

  return (
    <div className="notes-panel">
      <form
        className="notes-panel__form"
        onSubmit={(e) => {
          if (!isAdmin) {
            e.preventDefault();
            onLoginClick();
            return;
          }
          addNote(e);
        }}
      >
        <input
          type="text"
          placeholder={isAdmin ? "Новая заметка..." : "Войдите, чтобы добавить заметку"}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={!isAdmin}
        />
        <button
          type="button"
          className={`btn ${!isAdmin ? "btn--locked" : ""}`}
          onClick={(e) => {
            if (!isAdmin) {
              onLoginClick();
            } else {
              addNote(e);
            }
          }}
          disabled={submitting}
        >
          {submitting ? "Добавляю..." : "Добавить"}
        </button>
      </form>

      {notesLoading ? (
        <p className="notes-panel__empty">Загрузка...</p>
      ) : notesError ? (
        <p className="notes-panel__error">{notesError}</p>
      ) : notes.length === 0 ? (
        <p className="notes-panel__empty">Заметок пока нет</p>
      ) : (
        <ul className={`notes-panel__list ${!isAdmin ? "notes-panel__list--locked" : ""}`}>
          {notes.map((note) => (
            <li key={note.id} className="notes-panel__item">
              <div className="notes-panel__meta">
                <small>{formatDateTime(note.created_at)}</small>
                <button
                  type="button"
                  className={`notes-panel__delete ${!isAdmin ? "btn--locked" : ""}`}
                  onClick={() => (isAdmin ? deleteNote(note.id) : onLoginClick())}
                  title={!isAdmin ? "Войдите, чтобы удалить" : ""}
                >
                  ×
                </button>
              </div>
              <div className="notes-panel__text">{note.text}</div>
            </li>
          ))}
        </ul>
      )}

      <div className="notes-panel__pagination">
        <button
          type="button"
          onClick={() => {
            const p = page - 1;
            setPage(p);
            fetchNotes(p);
          }}
          disabled={page === 0}
        >
          ←
        </button>
        <span>
          {page + 1} / {totalPages}
        </span>
        <button
          type="button"
          onClick={() => {
            const p = page + 1;
            setPage(p);
            fetchNotes(p);
          }}
          disabled={page + 1 >= totalPages}
        >
          →
        </button>
      </div>
    </div>
  );
}
