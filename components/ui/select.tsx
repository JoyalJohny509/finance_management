import * as React from "react"

interface SelectProps {
    value?: string
    defaultValue?: string
    onValueChange?: (value: string) => void
    children: React.ReactNode
}

function Select({ value, defaultValue, onValueChange, children }: SelectProps) {
    return (
        <SelectContext.Provider value={{ value: value ?? defaultValue ?? '', onValueChange: onValueChange ?? (() => {}) }}>
            {children}
        </SelectContext.Provider>
    )
}

const SelectContext = React.createContext<{ value: string, onValueChange: (v: string) => void }>({ value: '', onValueChange: () => {} })

function SelectTrigger({ className = '', children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div className={`select ${className}`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }} {...props}>
            {children}
        </div>
    )
}

function SelectValue({ placeholder }: { placeholder?: string }) {
    const { value } = React.useContext(SelectContext)
    return <span style={{ color: value ? 'var(--text-primary)' : 'var(--text-tertiary)' }}>{value || placeholder}</span>
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function SelectContent({ children }: React.HTMLAttributes<HTMLDivElement> & { children?: React.ReactNode }) {
    return <>{children}</>
}

function SelectItem({ value, children, ...props }: React.HTMLAttributes<HTMLOptionElement> & { value: string }) {
    return <option value={value} {...props}>{children}</option>
}

// Simplified select for actual usage — use native select
interface NativeSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    onValueChange?: (value: string) => void
}

function NativeSelect({ className = '', onValueChange, onChange, children, ...props }: NativeSelectProps) {
    return (
        <select
            className={`select ${className}`}
            onChange={(e) => {
                onChange?.(e)
                onValueChange?.(e.target.value)
            }}
            {...props}
        >
            {children}
        </select>
    )
}

export { Select, SelectTrigger, SelectValue, SelectContent, SelectItem, NativeSelect }
