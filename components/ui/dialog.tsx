"use client"

import * as React from "react"

interface DialogProps {
    open?: boolean
    onOpenChange?: (open: boolean) => void
    children: React.ReactNode
}

function Dialog({ open, onOpenChange, children }: DialogProps) {
    const [internalOpen, setInternalOpen] = React.useState(false)
    const isOpen = open ?? internalOpen
    const setOpen = onOpenChange ?? setInternalOpen

    return (
        <DialogContext.Provider value={{ open: isOpen, setOpen }}>
            {children}
        </DialogContext.Provider>
    )
}

const DialogContext = React.createContext<{ open: boolean, setOpen: (v: boolean) => void }>({ open: false, setOpen: () => {} })

function DialogTrigger({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { asChild?: boolean }) {
    const { setOpen } = React.useContext(DialogContext)
    return (
        <button type="button" onClick={() => setOpen(true)} {...props}>
            {children}
        </button>
    )
}

function DialogContent({ children, className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) {
    const { open, setOpen } = React.useContext(DialogContext)
    if (!open) return null
    return (
        <>
            <div className="dialog-overlay" onClick={() => setOpen(false)} />
            <div className={`dialog-content ${className}`} {...props}>
                <button
                    onClick={() => setOpen(false)}
                    style={{
                        position: 'absolute',
                        top: 'var(--space-4)',
                        right: 'var(--space-4)',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: 'var(--text-tertiary)',
                        padding: 'var(--space-1)',
                        borderRadius: 'var(--radius-sm)',
                        transition: 'color 0.2s',
                    }}
                    aria-label="Close"
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                </button>
                {children}
            </div>
        </>
    )
}

function DialogHeader({ className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div className={`dialog-header ${className}`} {...props} />
}

function DialogTitle({ className = '', ...props }: React.HTMLAttributes<HTMLHeadingElement>) {
    return <h2 className={`dialog-title ${className}`} {...props} />
}

function DialogDescription({ className = '', ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
    return <p className={`dialog-description ${className}`} {...props} />
}

function DialogFooter({ className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) {
    return <div className={`dialog-footer ${className}`} {...props} />
}

export { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter }
