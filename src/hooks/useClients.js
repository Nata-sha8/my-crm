import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabaseClient";

const PAGE_SIZE = 10;

export function useClients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [errorMsg, setErrorMsg] = useState(null);
  const [appliedSearch, setAppliedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);

  const requestId = useRef(0);

  const fetchClients = useCallback(async () => {
    const currentId = ++requestId.current;

    setLoading(true);
    setErrorMsg(null);

    const from = page * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;

    let query = supabase.from("clients").select("*, notes(count)", { count: "exact" }).range(from, to);

    if (sortBy === "name") {
      query = query.order("name", { ascending: true }).order("id", { ascending: true });
    } else {
      query = query.order("created_at", { ascending: false });
    }
    if (appliedSearch.trim()) {
      query = query.ilike("name", `%${appliedSearch.trim()}%`);
    }
    if (statusFilter !== "all") {
      query = query.eq("status", statusFilter);
    }

    const { data, error, count } = await query;
    if (currentId !== requestId.current) return;

    if (error) {
      console.error("Ошибка загрузки:", error);

      setErrorMsg(error.message || "Не удалось загрузить данные");
      setClients([]);
      setTotalCount(0);
    } else {
      const mapped = (data ?? []).map((c) => ({
        ...c,
        notesCount: c.notes?.[0]?.count ?? 0,
      }));
      setClients(mapped);
      setTotalCount(count ?? 0);
    }
    setLoading(false);
  }, [appliedSearch, statusFilter, sortBy, page]);

  function handleSearch() {
    setAppliedSearch(search);
    setPage(0);
  }

  function handleReset() {
    setSearch("");
    setAppliedSearch("");
    setStatusFilter("all");
    setSortBy("newest");
    setPage(0);
  }

  function handleNotesCountChange(clientId, delta) {
    setClients((prev) =>
      prev.map((c) => (c.id === clientId ? { ...c, notesCount: Math.max(0, c.notesCount + delta) } : c)),
    );
  }

  useEffect(() => {
    fetchClients();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appliedSearch, statusFilter, sortBy, page]);

  return {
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
  };
}
