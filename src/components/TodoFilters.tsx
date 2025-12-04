"use client";

import { TodoFilters as TodoFiltersType, Priority, priorityInfo, FilterStatus, SortOption, SortDirection } from "@/types";
import { Category } from "@/types";

interface TodoFiltersProps {
  filters: TodoFiltersType;
  categories: Category[];
  onFilterChange: (filters: TodoFiltersType) => void;
  onOpenCategoryManager: () => void;
}

export default function TodoFiltersComponent({
  filters,
  categories,
  onFilterChange,
  onOpenCategoryManager,
}: TodoFiltersProps) {
  const handleStatusChange = (status: FilterStatus) => {
    onFilterChange({ ...filters, status });
  };

  const handlePriorityChange = (priority: Priority | undefined) => {
    onFilterChange({ ...filters, priority });
  };

  const handleCategoryChange = (category_id: string | undefined) => {
    onFilterChange({ ...filters, category_id });
  };

  const handleSearchChange = (search: string) => {
    onFilterChange({ ...filters, search });
  };

  const handleSortChange = (sortBy: SortOption) => {
    const newDirection: SortDirection =
      filters.sortBy === sortBy && filters.sortDirection === "desc" ? "asc" : "desc";
    onFilterChange({ ...filters, sortBy, sortDirection: newDirection });
  };

  return (
    <div className="pixel-card p-4 mb-4">
      <div className="flex items-center justify-between mb-3">
        <p
          className="text-sm font-bold"
          style={{ color: "var(--primary)" }}
        >
          ▸ FILTERS
        </p>
        <button
          onClick={onOpenCategoryManager}
          className="text-xs px-2 py-1 border-2 transition-all"
          style={{
            borderColor: "var(--border)",
            color: "var(--muted-foreground)",
          }}
        >
          카테고리 관리
        </button>
      </div>

      {/* 검색 */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="퀘스트 검색..."
          value={filters.search || ""}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="pixel-input w-full px-4 py-2 focus:outline-none text-sm"
          style={{ color: "var(--foreground)" }}
        />
      </div>

      {/* 상태 필터 */}
      <div className="flex gap-2 mb-3 flex-wrap">
        {(["all", "active", "completed"] as FilterStatus[]).map((status) => (
          <button
            key={status}
            onClick={() => handleStatusChange(status)}
            className="px-3 py-1 text-xs font-bold transition-all"
            style={{
              border: "2px solid",
              borderColor: filters.status === status ? "var(--primary)" : "var(--border)",
              background: filters.status === status ? "var(--primary)" : "var(--input-bg)",
              color: filters.status === status ? "white" : "var(--muted-foreground)",
            }}
          >
            {status === "all" ? "전체" : status === "active" ? "진행중" : "완료"}
          </button>
        ))}
      </div>

      {/* 우선순위 필터 */}
      <div className="flex gap-2 mb-3 flex-wrap">
        <button
          onClick={() => handlePriorityChange(undefined)}
          className="px-2 py-1 text-xs transition-all"
          style={{
            border: "2px solid",
            borderColor: !filters.priority ? "var(--primary)" : "var(--border)",
            background: !filters.priority ? "var(--primary)" : "var(--input-bg)",
            color: !filters.priority ? "white" : "var(--muted-foreground)",
          }}
        >
          모든 우선순위
        </button>
        {(Object.keys(priorityInfo) as Priority[]).map((p) => (
          <button
            key={p}
            onClick={() => handlePriorityChange(p)}
            className="px-2 py-1 text-xs transition-all"
            style={{
              border: "2px solid",
              borderColor: filters.priority === p ? priorityInfo[p].color : "var(--border)",
              background: filters.priority === p ? `${priorityInfo[p].color}20` : "var(--input-bg)",
              color: filters.priority === p ? priorityInfo[p].color : "var(--muted-foreground)",
            }}
          >
            {priorityInfo[p].icon} {priorityInfo[p].label}
          </button>
        ))}
      </div>

      {/* 카테고리 필터 */}
      {categories.length > 0 && (
        <div className="flex gap-2 mb-3 flex-wrap">
          <button
            onClick={() => handleCategoryChange(undefined)}
            className="px-2 py-1 text-xs transition-all"
            style={{
              border: "2px solid",
              borderColor: !filters.category_id ? "var(--primary)" : "var(--border)",
              background: !filters.category_id ? "var(--primary)" : "var(--input-bg)",
              color: !filters.category_id ? "white" : "var(--muted-foreground)",
            }}
          >
            모든 카테고리
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategoryChange(cat.id)}
              className="px-2 py-1 text-xs transition-all"
              style={{
                border: "2px solid",
                borderColor: filters.category_id === cat.id ? cat.color : "var(--border)",
                background: filters.category_id === cat.id ? `${cat.color}20` : "var(--input-bg)",
                color: filters.category_id === cat.id ? cat.color : "var(--muted-foreground)",
              }}
            >
              {cat.icon} {cat.name}
            </button>
          ))}
        </div>
      )}

      {/* 정렬 */}
      <div
        className="flex gap-2 pt-3 border-t-2 flex-wrap"
        style={{ borderColor: "var(--border)" }}
      >
        <span
          className="text-xs py-1"
          style={{ color: "var(--muted-foreground)" }}
        >
          정렬:
        </span>
        {(
          [
            { value: "created_at", label: "생성일" },
            { value: "due_date", label: "마감일" },
            { value: "priority", label: "우선순위" },
          ] as { value: SortOption; label: string }[]
        ).map((sort) => (
          <button
            key={sort.value}
            onClick={() => handleSortChange(sort.value)}
            className="px-2 py-1 text-xs transition-all"
            style={{
              border: "2px solid",
              borderColor: filters.sortBy === sort.value ? "var(--primary)" : "var(--border)",
              background: filters.sortBy === sort.value ? "var(--primary)" : "var(--input-bg)",
              color: filters.sortBy === sort.value ? "white" : "var(--muted-foreground)",
            }}
          >
            {sort.label}
            {filters.sortBy === sort.value && (
              <span className="ml-1">
                {filters.sortDirection === "desc" ? "▼" : "▲"}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
