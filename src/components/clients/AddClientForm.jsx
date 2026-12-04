import { useState } from "react";
import { validateEmail } from "../../lib/validateEmail";
import { supabase } from "../../lib/supabaseClient";

export default function AddClientForm({ onCancel, onCreated, onError }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim() || submitting) return;

    const emailCheck = validateEmail(email);
    if (!emailCheck.ok) {
      setFormError(emailCheck.error);
      return;
    }
    setFormError(null);
    setSubmitting(true);

    const { error } = await supabase
      .from("clients")
      .insert({ name: name.trim(), email: emailCheck.value });
    setSubmitting(false);

    if (error) {
      onError?.("Не удалось добавить клиента", error.message || "Попробуйте ещё раз.");
    } else {
      setName("");
      setEmail("");
      onCreated();
    }
  }

  return (
    <form className="add-client-form" onSubmit={handleSubmit} noValidate>
      <label>
        Имя
        <input value={name} onChange={(e) => setName(e.target.value)} required />
      </label>
      <label>
        Email
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (formError) setFormError(null);
          }}
          aria-invalid={!!formError}
        />
      </label>
      {formError && <p className="field__error">{formError}</p>}
      <div className="add-client-form__actions">
        <button type="submit" disabled={submitting}>
          {submitting ? "Добавляю..." : "Добавить"}
        </button>
        <button type="button" onClick={onCancel}>
          Отмена
        </button>
      </div>
    </form>
  );
}