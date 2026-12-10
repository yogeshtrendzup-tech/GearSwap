import React, { useState, useRef, useEffect, useMemo } from "react";
import { ChevronDown, Check, Search } from "lucide-react";
import "./dropdown.css";

const CustomSelect = ({
  id,
  name,
  value = "",
  onChange,
  options = [],
  placeholder = "Select an option",
  disabled = false,
  error = "",
  searchable = false,
  compact = false,
  className = "",
  ariaLabel,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  const normalizedOptions = useMemo(
    () =>
      options.map((opt) =>
        typeof opt === "string" ? { value: opt, label: opt } : opt
      ),
    [options]
  );

  const filteredOptions = useMemo(() => {
    if (!searchable || !searchQuery.trim()) return normalizedOptions;
    const q = searchQuery.trim().toLowerCase();
    return normalizedOptions.filter((opt) =>
      opt.label.toLowerCase().includes(q)
    );
  }, [normalizedOptions, searchable, searchQuery]);

  const selectedOption = normalizedOptions.find(
    (opt) => String(opt.value) === String(value)
  );

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setSearchQuery("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isOpen && searchable) {
      setTimeout(() => searchInputRef.current?.focus(), 0);
    }
  }, [isOpen, searchable]);

  const selectValue = (opt) => {
    if (disabled) return;
    onChange?.(opt.value);
    setIsOpen(false);
    setSearchQuery("");
  };

  const handleKeyDown = (e) => {
    if (disabled) return;
    if (e.key === "Escape") {
      setIsOpen(false);
      return;
    }
    if (!isOpen && (e.key === "Enter" || e.key === " " || e.key === "ArrowDown")) {
      e.preventDefault();
      setIsOpen(true);
      setFocusedIndex(0);
      return;
    }
    if (!isOpen) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setFocusedIndex((prev) =>
        filteredOptions.length ? (prev + 1) % filteredOptions.length : -1
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setFocusedIndex((prev) =>
        filteredOptions.length
          ? (prev - 1 + filteredOptions.length) % filteredOptions.length
          : -1
      );
    } else if (e.key === "Home") {
      e.preventDefault();
      setFocusedIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setFocusedIndex(filteredOptions.length - 1);
    } else if (e.key === "Enter" && focusedIndex >= 0) {
      e.preventDefault();
      const target = filteredOptions[focusedIndex];
      if (target) selectValue(target);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`custom-select ${isOpen ? "is-open" : ""} ${
        disabled ? "is-disabled" : ""
      } ${error ? "has-error" : ""} ${compact ? "is-compact" : ""} ${className}`}
      onKeyDown={handleKeyDown}
    >
      <button
        type="button"
        id={id}
        name={name}
        className="dropdown-trigger"
        disabled={disabled}
        aria-label={ariaLabel || placeholder}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
      >
        <span
          className={`dropdown-trigger-value ${
            !selectedOption ? "is-placeholder" : ""
          }`}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown size={16} className="dropdown-chevron" />
      </button>

      {isOpen && (
        <div className="dropdown-menu" role="listbox">
          {searchable && (
            <div className="dropdown-search-wrap">
              <Search size={14} />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setFocusedIndex(0);
                }}
                placeholder="Search..."
              />
            </div>
          )}

          <div className="dropdown-options-list">
            {filteredOptions.length === 0 ? (
              <div className="dropdown-empty">No options found</div>
            ) : (
              filteredOptions.map((opt, idx) => {
                const isSelected = String(opt.value) === String(value);
                const isFocused = idx === focusedIndex;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`dropdown-option ${
                      isSelected ? "is-selected" : ""
                    } ${isFocused ? "is-focused" : ""}`}
                    onClick={() => selectValue(opt)}
                  >
                    <span className="dropdown-option-label">{opt.label}</span>
                    {isSelected && <Check size={14} />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {error && <span className="dropdown-error-text">{error}</span>}
    </div>
  );
};

export default CustomSelect;
