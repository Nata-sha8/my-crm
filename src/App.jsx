import { useState } from "react";
import { supabase } from "./lib/supabaseClient";

import { useClients } from "./hooks/useClients";
import { useAuth } from "./hooks/useAuth";
import Toolbar from "./components/clients/Toolbar";
import ClientsTable from "./components/clients/ClientsTable";
import DetailPanel from "./components/clients/DetailPanel";
import NotesSection from "./components/notes/NotesSection";
import ConfirmDialog from "./components/ui/ConfirmDialog";
import AlertDialog from "./components/ui/AlertDialog";
import LoginDialog from "./components/ui/LoginDialog";

import "./styles/main.scss";

function App() {
  const {
    clients,
    loading,
    errorMsg,
    search,
    setSearch,
    appliedSearch,
    statusFilter,
    setStatusFilter,
    sortBy,
    setSortBy,
    page,
    setPage,
    totalCount,
    PAGE_SIZE,
    fetchClients,
    handleSearch,
    handleReset,
    handleNotesCountChange,
  } = useClients();

  const { isAdmin } = useAuth();
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [alertState, setAlertState] = useState(null);
  const [selectedClientId, setSelectedClientId] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const selectedClient = clients.find((c) => c.id === selectedClientId) || null;

  const handleLogout = () => supabase.auth.signOut();

  async function handleDelete(id) {
    const { error } = await supabase.from("clients").delete().eq("id", id);
    if (error) {
      console.error("Ошибка удаления:", error);
      setAlertState({
        title: "Не удалось удалить клиента",
        message: error.message || "Попробуйте ещё раз.",
      });
    } else {
      if (selectedClientId === id) setSelectedClientId(null);
      fetchClients();
    }
  }

  function handleAddClick() {
    setShowAddForm(true);
    setSelectedClientId(null);
  }

  function handleSelectClient(id) {
    setShowAddForm(false);
    setSelectedClientId(id);
  }

  return (
    <div className="app">
      <div className="app__header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 className="app__title">Мои клиенты</h1>
        {isAdmin ? (
          <button className="btn btn--danger" onClick={handleLogout}>
            Выйти
          </button>
        ) : (
          <button className="btn btn--primary" onClick={() => setIsLoginOpen(true)}>
            Войти
          </button>
        )}
      </div>

      <Toolbar
        search={search}
        setSearch={setSearch}
        statusFilter={statusFilter}
        setStatusFilter={(val) => {
          setStatusFilter(val);
          setPage(0);
        }}
        sortBy={sortBy}
        setSortBy={(val) => {
          setSortBy(val);
          setPage(0);
        }}
        handleSearch={handleSearch}
        handleReset={handleReset}
        onAddClick={handleAddClick}
        fetchClients={fetchClients}
        loading={loading}
        isAdmin={isAdmin}
        onLoginClick={() => setIsLoginOpen(true)}
      />

      <div className="app__table-section">
        <ClientsTable
          clients={clients}
          loading={loading}
          errorMsg={errorMsg}
          fetchClients={fetchClients}
          appliedSearch={appliedSearch}
          statusFilter={statusFilter}
          selectedClientId={selectedClientId}
          onSelectClient={handleSelectClient}
          handleReset={handleReset}
          page={page}
          setPage={setPage}
          totalCount={totalCount}
          PAGE_SIZE={PAGE_SIZE}
        />
      </div>

      <div className="app__bottom">
        <div className="app__bottom-left">
          <DetailPanel
            showAddForm={showAddForm}
            setShowAddForm={setShowAddForm}
            selectedClient={selectedClient}
            fetchClients={fetchClients}
            setConfirmDeleteId={setConfirmDeleteId}
            setAlertState={setAlertState}
            isAdmin={isAdmin}
            onLoginClick={() => setIsLoginOpen(true)}
          />
        </div>

        <div className="app__bottom-right">
          <NotesSection
            selectedClient={selectedClient}
            handleNotesCountChange={handleNotesCountChange}
            onError={(title, message) => setAlertState({ title, message })}
            isAdmin={isAdmin}
            onLoginClick={() => setIsLoginOpen(true)}
          />
        </div>
      </div>

      <LoginDialog
        open={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onError={(title, message) => setAlertState({ title, message })}
      />

      <ConfirmDialog
        open={confirmDeleteId !== null}
        title="Удалить клиента?"
        description="Это действие нельзя отменить. Заметки клиента тоже будут удалены."
        confirmLabel="Удалить"
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={async () => {
          const id = confirmDeleteId;
          setConfirmDeleteId(null);
          await handleDelete(id);
        }}
      />

      <AlertDialog
        open={alertState !== null}
        title={alertState?.title}
        message={alertState?.message}
        onClose={() => setAlertState(null)}
      />
    </div>
  );
}

export default App;
