import type { ButtonHTMLAttributes } from "react"
import { buttonStyles } from "./buttonStyles"

export function Button({ variant = "primary", className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof buttonStyles
}) {
  return <button type="button" className={`${buttonStyles[variant]} ${className}`} {...props} />
}
