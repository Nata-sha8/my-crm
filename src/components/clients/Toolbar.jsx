export default function Toolbar({
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  sortBy,
  setSortBy,
  handleSearch,
  handleReset,
  onAddClick,
  fetchClients,
  loading,
  isAdmin,
  onLoginClick,
}) {
  return (
    <div className="app__toolbar">
      <button
        type="button"
        className={`btn btn--primary ${!isAdmin ? "btn--locked" : ""}`}
        onClick={() => (isAdmin ? onAddClick() : onLoginClick())}
        title={!isAdmin ? "Войдите, чтобы добавлять клиентов" : ""}
      >
        Добавить
      </button>
      <button type="button" onClick={() => fetchClients()} disabled={loading}>
        Обновить
      </button>

      <span className="app__toolbar-sep" />

      <form
        className="app__toolbar-search"
        onSubmit={(e) => {
          e.preventDefault();
          handleSearch();
        }}
      >
        <input placeholder="Поиск по имени..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <button type="submit">Найти</button>
        <button type="button" onClick={handleReset}>
          Сбросить
        </button>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">Все статусы</option>
          <option value="new">Новый</option>
          <option value="in_progress">В работе</option>
          <option value="closed">Закрыт</option>
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="newest">Сначала новые</option>
          <option value="name">По имени</option>
        </select>
      </form>
    </div>
  );
}
