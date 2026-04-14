import * as React from "react"

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>

const Input = React.forwardRef<HTMLInputElement, InputProps>(
    ({ className = '', type, ...props }, ref) => (
        <input
            type={type}
            ref={ref}
            className={`input ${className}`}
            {...props}
        />
    )
)
Input.displayName = "Input"

export { Input }
