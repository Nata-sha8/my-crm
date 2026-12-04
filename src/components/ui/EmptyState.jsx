export default function EmptyState({ hasFilters, onReset }) {
  if (hasFilters) {
    return (
      <div className="empty-state">
        <p className="empty-state__title">Ничего не найдено</p>
        <p className="empty-state__description">По вашему запросу нет клиентов. Попробуйте изменить условия поиска.</p>
        <button type="button" className="btn btn--primary" onClick={onReset}>Сбросить фильтры</button>
      </div>
    );
  }

  return (
    <div className="empty-state">
      <p className="empty-state__title">Пока нет клиентов</p>
      <p className="empty-state__description">Добавьте первого клиента, чтобы начать работу.</p>
    </div>
  );
}
