import * as React from "react"

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
    ({ className = '', ...props }, ref) => (
        <textarea
            ref={ref}
            className={`textarea ${className}`}
            {...props}
        />
    )
)
Textarea.displayName = "Textarea"

export { Textarea }
