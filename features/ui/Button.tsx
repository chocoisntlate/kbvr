"use client";

import type { ButtonHTMLAttributes, Ref } from "react";
import {
  buttonClasses,
  type ButtonTone,
  type ButtonVariant,
} from "./buttonClasses";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  tone?: ButtonTone;
  ref?: Ref<HTMLButtonElement>;
};

export function Button({
  variant,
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
      className={`${buttonClasses({ variant, tone })} ${className}`.trim()}
      {...props}
    />
  );
}
