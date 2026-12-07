"use client";

import { useState } from "react";
import { inputClass, secondaryButtonClass } from "./form-styles";

const HEX_PATTERN = /^#(?:[0-9A-F]{3}|[0-9A-F]{6})$/;

function expandHex(value: string): string {
  if (/^#[0-9A-F]{6}$/.test(value)) {
    return value;
  }

  if (/^#[0-9A-F]{3}$/.test(value)) {
    const [, r, g, b] = value;
    return `#${r}${r}${g}${g}${b}${b}`;
  }

  return "#FFFFFF";
}

export function ColorPickerInput({
  id,
  name,
  defaultValue,
}: {
  id?: string;
  name: string;
  defaultValue?: string | null;
}) {
  const [value, setValue] = useState((defaultValue ?? "").toUpperCase());

  function handleTextChange(next: string) {
    const normalized = next
      .toUpperCase()
      .replace(/[^#0-9A-F]/g, "")
      .slice(0, 7);

    setValue(normalized);
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label="Selector de color"
          value={expandHex(value)}
          onChange={(event) => setValue(event.target.value.toUpperCase())}
          className="h-11 w-14 shrink-0 cursor-pointer rounded-xl border border-slate-200 bg-white p-1 shadow-sm"
        />
        <div className="min-w-0 flex-1">
          <input
            id={id}
            name={name}
            type="text"
            value={value}
            onChange={(event) => handleTextChange(event.target.value)}
            maxLength={7}
            placeholder="#FFFFFF"
            className={inputClass}
          />
        </div>
        {value ? (
          <button
            type="button"
            onClick={() => setValue("")}
            className={secondaryButtonClass}
          >
            Sin color
          </button>
        ) : null}
      </div>

      {value && !HEX_PATTERN.test(value) ? (
        <p className="text-xs text-red-600">
          Usa un hex válido, por ejemplo #FFFFFF.
        </p>
      ) : null}
    </div>
  );
}
