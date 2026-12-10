import { useState } from "react";
import { supabase } from "../../lib/supabaseClient";

export default function LoginDialog({ open, onClose, onError }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setSubmitting(false);

    if (error) {
      onError?.("Ошибка входа", "Неверный email или пароль.");
    } else {
      onClose(); // Закрываем модалку при успехе
      setEmail("");
      setPassword("");
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <h2 className="modal__title">Вход в систему</h2>
        <form className="modal__description" onSubmit={handleSubmit} style={{ padding: "20px" }}>
          <label style={{ display: "block", marginBottom: "10px" }}>
            <span>Email:</span>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
              style={{ width: "100%", marginTop: "4px" }}
            />
          </label>
          <label style={{ display: "block", marginBottom: "20px" }}>
            <span>Пароль:</span>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
              style={{ width: "100%", marginTop: "4px" }}
            />
          </label>
          <div className="modal__actions" style={{ marginTop: "20px" }}>
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" className="btn btn--primary" disabled={submitting}>
              {submitting ? "Вход..." : "Войти"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}