"use client";

import { useId, useState, type FormEvent } from "react";
import { SearchInput } from "@/lib/schemas";

export type SearchValues = { product: string; country: string; company: string; pitch: string };
type Field = keyof SearchValues;

const EXAMPLES: Array<Pick<SearchValues, "product" | "country">> = [
  { product: "100% cotton bed linen", country: "Germany" },
  { product: "Basmati rice", country: "United Arab Emirates" },
  { product: "Surgical instruments", country: "United States" },
];

const inputClass =
  "mt-1.5 w-full rounded-2xl border border-line bg-surface px-4 py-3 text-base text-ink placeholder:text-muted/70";

export function SearchForm({
  onSubmit,
  disabled = false,
}: {
  onSubmit: (values: SearchValues) => void;
  disabled?: boolean;
}) {
  const id = useId();
  const [values, setValues] = useState<SearchValues>({
    product: "",
    country: "",
    company: "",
    pitch: "",
  });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});

  const set = (field: Field) => (value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    setErrors((e) => ({ ...e, [field]: undefined }));
  };

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const parsed = SearchInput.safeParse(values);
    if (!parsed.success) {
      const next: Partial<Record<Field, string>> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as Field;
        if (!next[field]) next[field] = messageFor(field, values[field]);
      }
      setErrors(next);
      return;
    }
    onSubmit(parsed.data);
  }

  const field = (
    name: Field,
    label: string,
    props: { placeholder: string; optional?: boolean },
  ) => {
    const inputId = `${id}-${name}`;
    const errorId = `${inputId}-error`;
    return (
      <div>
        <label htmlFor={inputId} className="text-sm font-medium text-ink">
          {label}
          {props.optional && <span className="font-normal text-muted"> (optional)</span>}
        </label>
        <input
          id={inputId}
          name={name}
          value={values[name]}
          onChange={(e) => set(name)(e.target.value)}
          placeholder={props.placeholder}
          aria-invalid={errors[name] ? true : undefined}
          aria-describedby={errors[name] ? errorId : undefined}
          className={inputClass}
        />
        {errors[name] && (
          <p id={errorId} className="mt-1 text-sm text-accent-strong">
            {errors[name]}
          </p>
        )}
      </div>
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Find buyers"
      className="rounded-3xl border border-line bg-surface p-5 sm:p-6"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {field("product", "What do you export?", { placeholder: "e.g. 100% cotton bed linen" })}
        {field("country", "Target country", { placeholder: "e.g. Germany" })}
        {field("company", "Your company", { placeholder: "e.g. Lahore Linen Co", optional: true })}
        {field("pitch", "Your pitch", {
          placeholder: "e.g. MOQ 500 sets, OEKO-TEX certified",
          optional: true,
        })}
      </div>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" aria-label="Examples">
          {EXAMPLES.map((ex) => (
            <button
              key={ex.product}
              type="button"
              disabled={disabled}
              onClick={() => {
                setValues((v) => ({ ...v, ...ex }));
                setErrors({});
              }}
              className="rounded-full border border-line px-3 py-1.5 text-sm text-ink hover:bg-bg disabled:opacity-50"
            >
              {ex.product} → {ex.country}
            </button>
          ))}
        </div>
        <button
          type="submit"
          disabled={disabled}
          className="h-11 shrink-0 rounded-full bg-accent-strong px-6 text-base font-medium text-white hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
        >
          {disabled ? "Agent working…" : "Find buyers"}
        </button>
      </div>
    </form>
  );
}

function messageFor(field: Field, value: string): string {
  const label = { product: "Product", country: "Country", company: "Company", pitch: "Pitch" }[
    field
  ];
  if (value.trim().length < 2 && (field === "product" || field === "country")) {
    return `${label} is required`;
  }
  return `${label} is too long`;
}
