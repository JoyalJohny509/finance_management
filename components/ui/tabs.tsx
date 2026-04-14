"use client"

import * as React from "react"

interface TabsContextType {
    value: string
    onValueChange: (value: string) => void
}

const TabsContext = React.createContext<TabsContextType>({ value: '', onValueChange: () => {} })

interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
    defaultValue: string
    value?: string
    onValueChange?: (value: string) => void
}

function Tabs({ defaultValue, value: controlledValue, onValueChange, className = '', children, ...props }: TabsProps) {
    const [internalValue, setInternalValue] = React.useState(defaultValue)
    const value = controlledValue ?? internalValue
    const handleChange = (v: string) => {
        setInternalValue(v)
        onValueChange?.(v)
    }

    return (
        <TabsContext.Provider value={{ value, onValueChange: handleChange }}>
            <div className={className} {...props} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', ...props.style }}>
                {children}
            </div>
        </TabsContext.Provider>
    )
}

function TabsList({ className = '', children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div className={`tabs-list ${className}`} role="tablist" {...props}>
            {children}
        </div>
    )
}

interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    value: string
}

function TabsTrigger({ value, className = '', children, ...props }: TabsTriggerProps) {
    const ctx = React.useContext(TabsContext)
    const isActive = ctx.value === value
    return (
        <button
            role="tab"
            data-state={isActive ? 'active' : 'inactive'}
            className={`tab-trigger ${isActive ? 'active' : ''} ${className}`}
            onClick={() => ctx.onValueChange(value)}
            {...props}
        >
            {children}
        </button>
    )
}

interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
    value: string
}

function TabsContent({ value, className = '', children, ...props }: TabsContentProps) {
    const ctx = React.useContext(TabsContext)
    if (ctx.value !== value) return null
    return (
        <div role="tabpanel" className={`tab-content ${className}`} {...props}>
            {children}
        </div>
    )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
