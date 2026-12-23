"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export type ComboboxOption = {
  value: string;
  label: string;
  hint?: string | number;
};

type Props = {
  value: string;
  options: ComboboxOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  className?: string;
  buttonClassName?: string;
  align?: "left" | "right";
};

function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

export function Combobox({
  value,
  options,
  onChange,
  placeholder = "Select…",
  searchPlaceholder = "Search",
  className,
  buttonClassName,
  align = "left",
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listboxId = useId();

  const selected = options.find((o) => o.value === value);
  const buttonLabel = selected?.label ?? placeholder;

  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return options;
    return options.filter((o) => normalize(o.label).includes(q));
  }, [options, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query, open]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const scrollActive = useCallback((idx: number) => {
    const el = listRef.current?.querySelector<HTMLElement>(
      `[data-idx="${idx}"]`
    );
    el?.scrollIntoView({ block: "nearest" });
  }, []);

  const commit = (val: string) => {
    onChange(val);
    setOpen(false);
    setQuery("");
  };

  return (
    <div ref={rootRef} className={`relative inline-block ${className ?? ""}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        className={`inline-flex items-center justify-between gap-2 rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-sm text-zinc-900 hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:border-zinc-600 ${buttonClassName ?? ""}`}
      >
        <span className="truncate">{buttonLabel}</span>
        <span className="text-xs text-zinc-400">▾</span>
      </button>

      {open && (
        <div
          className={`absolute z-50 mt-1 w-64 ${align === "right" ? "right-0" : "left-0"} overflow-hidden rounded-md border border-zinc-200 bg-white shadow-lg dark:border-zinc-800 dark:bg-zinc-950`}
        >
          <div className="border-b border-zinc-100 p-2 dark:border-zinc-900">
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  const next = Math.min(activeIdx + 1, filtered.length - 1);
                  setActiveIdx(next);
                  scrollActive(next);
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  const prev = Math.max(activeIdx - 1, 0);
                  setActiveIdx(prev);
                  scrollActive(prev);
                } else if (e.key === "Enter") {
                  e.preventDefault();
                  if (filtered[activeIdx]) commit(filtered[activeIdx].value);
                }
              }}
              className="w-full rounded border border-zinc-200 bg-white px-2 py-1 text-sm outline-none focus:border-emerald-500 dark:border-zinc-800 dark:bg-zinc-950"
            />
          </div>
          <ul
            ref={listRef}
            id={listboxId}
            role="listbox"
            className="max-h-64 overflow-y-auto py-1 text-sm"
          >
            {filtered.length === 0 && (
              <li className="px-3 py-2 text-zinc-500">No matches</li>
            )}
            {filtered.map((o, i) => {
              const isActive = i === activeIdx;
              const isSelected = o.value === value;
              return (
                <li
                  key={o.value}
                  data-idx={i}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIdx(i)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    commit(o.value);
                  }}
                  className={`flex cursor-pointer items-center justify-between gap-3 px-3 py-1.5 ${
                    isActive
                      ? "bg-zinc-100 dark:bg-zinc-900"
                      : "hover:bg-zinc-50 dark:hover:bg-zinc-900/60"
                  } ${isSelected ? "font-medium text-emerald-700 dark:text-emerald-400" : "text-zinc-800 dark:text-zinc-200"}`}
                >
                  <span className="truncate">{o.label}</span>
                  {o.hint !== undefined && (
                    <span className="shrink-0 text-xs tabular-nums text-zinc-500">
                      {o.hint}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
