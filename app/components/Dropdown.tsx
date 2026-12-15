"use client";

import {
  useCallback,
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
  allowCustomValue?: boolean;
  customValueMeta?: string;
};

export function Dropdown<T extends string>({
  ariaLabel,
  value,
  options,
  onChange,
  searchable = false,
  searchPlaceholder = "Search",
  allowCustomValue = false,
  customValueMeta = "Use this value",
}: DropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const selected = options.find((option) => option.value === value);
  const customSelection: DropdownOption<T> | undefined =
    !selected && allowCustomValue && value
      ? { value, label: value, meta: customValueMeta }
      : undefined;
  const displayedSelection = selected ?? customSelection;

  const visibleOptions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return options;
    return options.filter((option) =>
      `${option.label} ${option.meta ?? ""}`
        .toLowerCase()
        .includes(normalized),
    );
  }, [options, query]);
  const customQuery = query.trim();
  const showCustomQuery =
    allowCustomValue &&
    Boolean(customQuery) &&
    !options.some(
      (option) => option.label.toLowerCase() === customQuery.toLowerCase(),
    );

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
  }, []);

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (
        rootRef.current &&
        !rootRef.current.contains(event.target as Node)
      ) {
        close();
      }
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [close]);

  useEffect(() => {
    if (!open || !searchable) return;
    const frame = window.requestAnimationFrame(() => searchRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [open, searchable]);

  const choose = (option: DropdownOption<T>) => {
    onChange(option.value);
    close();
    triggerRef.current?.focus();
  };

  return (
    <div className={`design-dropdown ${open ? "open" : ""}`} ref={rootRef} onKeyDown={(event) => {
      if (!open || event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      close();
      triggerRef.current?.focus();
    }}>
      <button
        className="design-dropdown-trigger"
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={listId}
        aria-haspopup="listbox"
        onClick={() => open ? close() : setOpen(true)}
      >
        <span className="design-dropdown-value">
          {displayedSelection?.leading ? (
            <i className="design-dropdown-leading" aria-hidden="true">
              {displayedSelection.leading}
            </i>
          ) : null}
          <span>
            <strong>{displayedSelection?.label ?? "Choose an option"}</strong>
            {displayedSelection?.meta ? (
              <small>{displayedSelection.meta}</small>
            ) : null}
          </span>
        </span>
        <span className="design-dropdown-arrow" aria-hidden="true">
          <i />
        </span>
      </button>

      <div className="design-dropdown-popover" inert={!open}>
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
          {showCustomQuery ? (
            <button
              className="design-dropdown-custom"
              type="button"
              role="option"
              aria-selected="false"
              onClick={() =>
                choose({
                  value: customQuery as T,
                  label: customQuery,
                  meta: customValueMeta,
                })
              }
            >
              <span>
                <strong>{customQuery}</strong>
                <small>{customValueMeta}</small>
              </span>
              <em aria-hidden="true">＋</em>
            </button>
          ) : null}
          {!visibleOptions.length && !showCustomQuery ? (
            <p className="design-dropdown-empty">No matching option</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
