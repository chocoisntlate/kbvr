"use client";

import type { ButtonHTMLAttributes, Ref } from "react";
import { buttonClasses, type ButtonTone } from "./buttonClasses";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: ButtonTone;
  ref?: Ref<HTMLButtonElement>;
};

export function Button({
  tone,
  type = "button",
  className = "",
  ref,
  ...props
}: ButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      className={`${buttonClasses({ tone })} ${className}`.trim()}
      {...props}
    />
  );
}
