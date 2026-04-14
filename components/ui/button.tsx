import * as React from "react"

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'default' | 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive' | 'link'
    size?: 'default' | 'sm' | 'lg' | 'icon'
    asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className = '', variant = 'default', size = 'default', children, ...props }, ref) => {

        const variantClass = {
            default: 'btn-primary',
            primary: 'btn-primary',
            secondary: 'btn-secondary',
            outline: 'btn-outline',
            ghost: 'btn-ghost',
            destructive: 'btn-danger',
            link: 'btn-ghost',
        }[variant]

        const sizeClass = {
            default: '',
            sm: 'btn-sm',
            lg: 'btn-lg',
            icon: 'btn-icon',
        }[size]

        return (
            <button
                ref={ref}
                className={`btn ${variantClass} ${sizeClass} ${className}`.trim()}
                {...props}
            >
                {children}
            </button>
        )
    }
)
Button.displayName = "Button"

export { Button }
export type { ButtonProps }
