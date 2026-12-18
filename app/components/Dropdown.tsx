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
    if (!open) return;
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
  }, [close, open]);

  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => {
      const root = rootRef.current;
      if (!root || document.activeElement !== triggerRef.current) return;
      const initial = searchRef.current ??
        root.querySelector<HTMLButtonElement>('[role="option"][aria-selected="true"]') ??
        root.querySelector<HTMLButtonElement>('[role="option"]');
      initial?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open, searchable]);

  const choose = (option: DropdownOption<T>) => {
    onChange(option.value);
    close();
    triggerRef.current?.focus();
  };

  return (
    <div
      className={`design-dropdown ${open ? "open" : ""}`}
      ref={rootRef}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
      onKeyDown={event => {
        if (event.key === "Escape" && open) {
          event.preventDefault();
          event.stopPropagation();
          close();
          triggerRef.current?.focus();
          return;
        }
        if (event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return;
        const searching = event.target === searchRef.current;
        const options = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="option"]'));
        if (searching && event.key === "Enter") {
          event.preventDefault();
          options[0]?.click();
          return;
        }
        if (open && !searching && (event.key === "Home" || event.key === "End")) {
          event.preventDefault();
          options[event.key === "Home" ? 0 : options.length - 1]?.focus();
          return;
        }
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        event.preventDefault();
        if (!open) {
          setOpen(true);
          return;
        }
        const current = options.findIndex(option => option === event.target);
        const down = event.key === "ArrowDown";
        const next = current < 0 ? (down ? 0 : options.length - 1) : current + (down ? 1 : -1);
        const option = options[next];
        requestAnimationFrame(() => {
          if (option) option.focus();
          else if (next < 0) searchRef.current?.focus();
        });
      }}
    >
      <button
        className="design-dropdown-trigger"
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        aria-describedby={listId + "-value"}
        aria-expanded={open}
        aria-controls={listId}
        aria-haspopup="listbox"
        onClick={event => {
          event.currentTarget.focus();
          if (open) close();
          else setOpen(true);
        }}
      >
        <span className="design-dropdown-value">
          {displayedSelection?.leading ? (
            <i className="design-dropdown-leading" aria-hidden="true">
              {displayedSelection.leading}
            </i>
          ) : null}
          <span>
            <strong id={listId + "-value"}>{displayedSelection?.label ?? "Choose an option"}</strong>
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
              aria-controls={listId}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        ) : null}
        <div
          className="design-dropdown-options"
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-label={ariaLabel}
        >
          {open && visibleOptions.map((option) => (
            <button
              className={option.value === value ? "selected" : ""}
              key={option.value}
              type="button"
              role="option"
              tabIndex={-1}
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
              tabIndex={-1}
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
        </div>
        {!visibleOptions.length && !showCustomQuery && (
          <p className="design-dropdown-empty" role="status">No matching option</p>
        )}
      </div>
    </div>
  );
}
