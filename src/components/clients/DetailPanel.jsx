import AddClientForm from "./AddClientForm";
import ClientDetailPanel from "./ClientDetailPanel";

export default function DetailPanel({
  showAddForm,
  setShowAddForm,
  selectedClient,
  fetchClients,
  setConfirmDeleteId,
  setAlertState,
}) {
  let header = "Выберите клиента";
  if (showAddForm) header = "Новый клиент";
  else if (selectedClient) header = "Информация о клиенте";

  return (
    <div className="app__detail-panel">
      <div className="app__detail-header">{header}</div>
      <div className="app__detail-body">
        {showAddForm ? (
          <AddClientForm
            onCancel={() => setShowAddForm(false)}
            onCreated={() => {
              setShowAddForm(false);
              fetchClients();
            }}
            onError={(title, message) => setAlertState({ title, message })}
          />
        ) : selectedClient ? (
          <ClientDetailPanel
            client={selectedClient}
            notesCount={selectedClient.notesCount}
            onUpdated={() => fetchClients()}
            onDeleted={(id) => setConfirmDeleteId(id)}
            onError={(title, message) => setAlertState({ title, message })}
          />
        ) : (
          <p className="app__detail-empty">Выберите строку в таблице сверху или нажмите «Добавить».</p>
        )}
      </div>
    </div>
  );
}
