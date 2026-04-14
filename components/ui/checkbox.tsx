import * as React from "react"

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
    onCheckedChange?: (checked: boolean) => void
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
    ({ className = '', onCheckedChange, onChange, ...props }, ref) => (
        <input
            type="checkbox"
            ref={ref}
            className={`checkbox ${className}`}
            onChange={(e) => {
                onChange?.(e)
                onCheckedChange?.(e.target.checked)
            }}
            {...props}
        />
    )
)
Checkbox.displayName = "Checkbox"

export { Checkbox }
