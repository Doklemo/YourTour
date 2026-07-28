"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export type DropdownOption<T extends string = string> = {
  value: T;
  label: string;
  leading?: string;
  meta?: string;
};

type DropdownProps<T extends string> = {
  ariaLabel: string;
  value: T;
  options: DropdownOption<T>[];
  onChange: (value: T) => void;
  searchable?: boolean;
  searchPlaceholder?: string;
};

export function Dropdown<T extends string>({
  ariaLabel,
  value,
  options,
  onChange,
  searchable = false,
  searchPlaceholder = "Search",
}: DropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const selected = options.find((option) => option.value === value);

  const visibleOptions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return options;
    return options.filter((option) =>
      `${option.label} ${option.meta ?? ""}`
        .toLowerCase()
        .includes(normalized),
    );
  }, [options, query]);

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (
        rootRef.current &&
        !rootRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  useEffect(() => {
    if (open && searchable) {
      window.requestAnimationFrame(() => searchRef.current?.focus());
    }
    if (!open) setQuery("");
  }, [open, searchable]);

  const choose = (option: DropdownOption<T>) => {
    onChange(option.value);
    setOpen(false);
  };

  return (
    <div className={`design-dropdown ${open ? "open" : ""}`} ref={rootRef}>
      <button
        className="design-dropdown-trigger"
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={listId}
        aria-haspopup="listbox"
        onClick={() => setOpen((current) => !current)}
      >
        <span className="design-dropdown-value">
          {selected?.leading ? (
            <i className="design-dropdown-leading" aria-hidden="true">
              {selected.leading}
            </i>
          ) : null}
          <span>
            <strong>{selected?.label ?? "Choose an option"}</strong>
            {selected?.meta ? <small>{selected.meta}</small> : null}
          </span>
        </span>
        <span className="design-dropdown-arrow" aria-hidden="true">
          <i />
        </span>
      </button>

      <div className="design-dropdown-popover">
        {searchable ? (
          <label className="design-dropdown-search">
            <span aria-hidden="true">⌕</span>
            <input
              ref={searchRef}
              value={query}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        ) : null}
        <div
          className="design-dropdown-options"
          id={listId}
          role="listbox"
          aria-label={ariaLabel}
        >
          {visibleOptions.map((option) => (
            <button
              className={option.value === value ? "selected" : ""}
              key={option.value}
              type="button"
              role="option"
              aria-selected={option.value === value}
              onClick={() => choose(option)}
            >
              {option.leading ? (
                <i className="design-dropdown-leading" aria-hidden="true">
                  {option.leading}
                </i>
              ) : null}
              <span>
                <strong>{option.label}</strong>
                {option.meta ? <small>{option.meta}</small> : null}
              </span>
              <em aria-hidden="true">✓</em>
            </button>
          ))}
          {!visibleOptions.length ? (
            <p className="design-dropdown-empty">No matching option</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
