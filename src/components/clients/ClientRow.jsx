import { formatDateTime } from "../../lib/formatDate";

const statusLabels = {
  new: "Новый",
  in_progress: "В работе",
  closed: "Закрыт",
};

export default function ClientRow({ client, selected, onSelect }) {
  return (
    <tr
      className={`client-row${selected ? " client-row--selected" : ""}`}
      onClick={onSelect}
    >
      <td className="client-row__name">{client.name}</td>
      <td className="client-row__email">{client.email || "—"}</td>
      <td className="client-row__status">
        <span className={`client-row__badge client-row__badge--${client.status ?? "new"}`}>
          {statusLabels[client.status] || client.status || "—"}
        </span>
      </td>
      <td className="client-row__date">
        {formatDateTime(client.created_at)}
      </td>
      <td className="client-row__notes">{client.notesCount > 0 ? client.notesCount : "—"}</td>
    </tr>
  );
}