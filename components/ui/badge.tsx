import * as React from "react"

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'secondary' | 'destructive' | 'outline'
}

function Badge({ className = '', variant = 'default', ...props }: BadgeProps) {
    const variantClass = {
        default: 'badge-default',
        primary: 'badge-primary',
        secondary: 'badge-default',
        success: 'badge-success',
        warning: 'badge-warning',
        danger: 'badge-danger',
        destructive: 'badge-danger',
        info: 'badge-info',
        outline: 'badge-default',
    }[variant]

    return <span className={`badge ${variantClass} ${className}`} {...props} />
}

export { Badge }
export type { BadgeProps }
