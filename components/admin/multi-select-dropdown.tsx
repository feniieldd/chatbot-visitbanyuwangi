"use client";

import { useState, useRef, useEffect } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import type { MultiSelectOption, MultiSelectGroup } from "@/types/admin";

export interface MultiSelectDropdownProps {
  groups: MultiSelectGroup[];
  selected: MultiSelectOption[];
  onChange: (selected: MultiSelectOption[]) => void;
  placeholder?: string;
  className?: string;
}

export function MultiSelectDropdown({
  groups,
  selected,
  onChange,
  placeholder = "Pilih...",
  className = "",
}: MultiSelectDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleOption = (option: MultiSelectOption) => {
    const exists = selected.find((s) => s.id === option.id);
    if (exists) {
      onChange(selected.filter((s) => s.id !== option.id));
    } else {
      onChange([...selected, option]);
    }
  };

  const removeOption = (id: string) => {
    onChange(selected.filter((s) => s.id !== id));
  };

  return (
    <div className={className} ref={dropdownRef}>
      {/* Selected Tags */}
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3" role="list" aria-label="Item terpilih">
          {selected.map((item) => (
            <span
              key={item.id}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-md bg-muted text-foreground"
            >
              {item.name}
              <button
                type="button"
                onClick={() => removeOption(item.id)}
                aria-label={`Hapus ${item.name}`}
                className="ml-1 hover:text-destructive"
              >
                <span className="sr-only">Hapus</span>
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Dropdown Button */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          className="w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg border border-border bg-background focus:outline-none focus:ring-1 focus:ring-ring"
        >
          <span className="text-muted-foreground">
            {selected.length === 0 ? placeholder : `${selected.length} terpilih`}
          </span>
          <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>

        {/* Dropdown Menu */}
        {isOpen && (
          <div
            className="absolute z-10 w-full mt-1 bg-card rounded-lg border border-border shadow-lg max-h-60 overflow-y-auto"
            role="listbox"
            aria-label="Opsi yang tersedia"
          >
            {groups.map((group, groupIndex) => (
              <div key={group.label} className={groupIndex > 0 ? "border-t border-border" : ""}>
                <div className="p-2" role="group" aria-label={group.label}>
                  <p className="px-2 py-1 text-xs font-semibold text-muted-foreground">
                    {group.label}
                  </p>
                  {group.options.map((option) => {
                    const isSelected = selected.some((s) => s.id === option.id);
                    const Icon = group.icon;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => toggleOption(option)}
                        role="option"
                        aria-selected={isSelected}
                        className={`w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded-md transition-colors ${
                          isSelected ? "bg-primary/10 text-primary" : "hover:bg-muted"
                        }`}
                      >
                        {Icon && <Icon className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />}
                        <span className="truncate">{option.name}</span>
                        {isSelected && <Check className="w-4 h-4 ml-auto" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
