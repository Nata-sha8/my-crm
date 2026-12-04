import NotesPanel from "./NotesPanel";

export default function NotesSection({ selectedClient, handleNotesCountChange, onError }) {
  return (
    <div className="app__detail-panel">
      <div className="app__detail-header">Заметки</div>
      <div className="app__detail-body">
        {selectedClient ? (
          <NotesPanel client={selectedClient} onNotesCountChange={handleNotesCountChange} onError={onError} />
        ) : (
          <p className="app__detail-empty">Заметки появятся, когда выберете клиента.</p>
        )}
      </div>
    </div>
  );
}
