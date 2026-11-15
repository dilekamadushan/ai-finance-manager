import type { FormFieldProps } from "./types.ts";

/** A labelled form control with its validation message underneath. */
export const FormField = ({ label, error, children }: FormFieldProps) => (
  <label className="flex flex-col gap-1.5 text-sm font-medium">
    {label}
    {children}
    {error ? (
      <span role="alert" className="text-xs font-normal text-danger">
        {error}
      </span>
    ) : null}
  </label>
);
