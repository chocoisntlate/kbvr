import { useId, type InputHTMLAttributes } from "react";
import { inputClasses } from "./inputClasses";

export function TextField({
  label,
  ...props
}: { label: string } & Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "id" | "className"
>) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-medium">
        {label}
      </label>
      <input {...props} id={id} className={`${inputClasses} w-full`} />
    </div>
  );
}
