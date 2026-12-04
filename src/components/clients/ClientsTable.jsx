import ClientRow from "./ClientRow";
import EmptyState from "../ui/EmptyState";

export default function ClientsTable({
  clients,
  loading,
  errorMsg,
  fetchClients,
  appliedSearch,
  statusFilter,
  selectedClientId,
  onSelectClient,
  handleReset,
  page,
  setPage,
  totalCount,
  PAGE_SIZE,
}) {
  if (loading) {
    return <p className="app__loading">Загрузка...</p>;
  }

  if (errorMsg) {
    return (
      <div className="app__error">
        <p className="app__error-title">Не удалось загрузить клиентов</p>
        <p className="app__error-message">{errorMsg}</p>
        <button type="button" className="btn btn--danger" onClick={() => fetchClients()}>
          Повторить
        </button>
      </div>
    );
  }

  if (clients.length === 0) {
    return <EmptyState hasFilters={appliedSearch.trim() !== "" || statusFilter !== "all"} onReset={handleReset} />;
  }

  return (
    <>
      <div className="app__table-wrap">
        <table className="app__table">
          <thead>
            <tr>
              <th>Имя</th>
              <th>Email</th>
              <th>Статус</th>
              <th>Дата создания</th>
              <th>Заметок</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((client) => (
              <ClientRow
                key={client.id}
                client={client}
                selected={client.id === selectedClientId}
                onSelect={() => {
                  onSelectClient(client.id);
                }}
              />
            ))}
          </tbody>
        </table>
      </div>
      <div className="app__pagination">
        <button type="button" onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0 || loading}>
          ←
        </button>
        <span>
          Стр. {page + 1} из {Math.max(1, Math.ceil(totalCount / PAGE_SIZE))}
        </span>
        <button
          type="button"
          onClick={() => setPage((p) => p + 1)}
          disabled={(page + 1) * PAGE_SIZE >= totalCount || loading}
        >
          →
        </button>
      </div>
    </>
  );
}
