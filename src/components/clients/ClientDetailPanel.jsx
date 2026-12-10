import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { formatDateTime } from "../../lib/formatDate";
import { validateEmail } from "../../lib/validateEmail";

export default function ClientDetailPanel({
  client,
  notesCount,
  onUpdated,
  onDeleted,
  onError,
  isAdmin,
  onLoginClick,
}) {
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(client.name);
  const [editEmail, setEditEmail] = useState(client.email || "");
  const [editStatus, setEditStatus] = useState(client.status ?? "new");

  async function saveEdit(e) {
    e.preventDefault();

    if (!editName.trim()) {
      onError?.("Некорректное имя", "Имя не может быть пустым.");
      return;
    }
    const emailCheck = validateEmail(editEmail);
    if (!emailCheck.ok) {
      onError?.("Некорректный email", emailCheck.error);
      return;
    }
    const { error } = await supabase
      .from("clients")
      .update({ name: editName.trim(), email: emailCheck.value, status: editStatus })
      .eq("id", client.id);
    if (error) {
      onError?.("Не удалось сохранить", error.message || "Попробуйте ещё раз.");
    } else {
      setEditing(false);
      onUpdated();
    }
  }

  function cancelEdit() {
    setEditName(client.name);
    setEditEmail(client.email || "");
    setEditStatus(client.status ?? "new");
    setEditing(false);
  }

  // Сброс при смене клиента
  useEffect(() => {
    setEditName(client.name);
    setEditEmail(client.email || "");
    setEditStatus(client.status ?? "new");
    setEditing(false);
  }, [client.id, client.name, client.email, client.status]);

  return (
    <div className="client-detail">
      <form className="client-detail__form" onSubmit={saveEdit}>
        <label>
          <span>Имя</span>
          <input value={editName} onChange={(e) => setEditName(e.target.value)} disabled={!editing} required />
        </label>
        <label>
          <span>Email</span>
          <input value={editEmail} onChange={(e) => setEditEmail(e.target.value)} disabled={!editing} />
        </label>
        <label>
          <span>Статус</span>
          <select value={editStatus} onChange={(e) => setEditStatus(e.target.value)} disabled={!editing}>
            <option value="new">Новый</option>
            <option value="in_progress">В работе</option>
            <option value="closed">Закрыт</option>
          </select>
        </label>
        <div className="client-detail__readonly">
          <span>Дата создания</span>
          <span>{formatDateTime(client.created_at)}</span>
        </div>
        <div className="client-detail__notes-count">
          <span>Заметок:</span>
          <b>{notesCount}</b>
        </div>

        <div className="client-detail__actions">
          {editing ? (
            <>
              <button type="submit" className="btn btn--primary">
                Сохранить
              </button>
              <button type="button" onClick={cancelEdit}>
                Отмена
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className={`btn btn--primary ${!isAdmin ? "btn--locked" : ""}`}
                onClick={(e) => {
                  if (!isAdmin) {
                    onLoginClick();
                    return;
                  }
                  e.preventDefault();
                  e.stopPropagation();
                  setEditing(true);
                }}
                title={!isAdmin ? "Войдите, чтобы редактировать" : ""}
              >
                Изменить
              </button>
              <button
                type="button"
                className={`btn ${!isAdmin ? "btn--locked" : ""}`}
                onClick={() => (isAdmin ? onDeleted(client.id) : onLoginClick())}
                title={!isAdmin ? "Войдите, чтобы удалять" : ""}
              >
                Удалить
              </button>
            </>
          )}
        </div>
      </form>
    </div>
  );
}
