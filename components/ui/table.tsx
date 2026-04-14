import * as React from "react"

function Table({ className = '', ...props }: React.HTMLAttributes<HTMLTableElement>) {
    return (
        <div className="table-wrapper">
            <table className={`table ${className}`} {...props} />
        </div>
    )
}

const TableHeader = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
    ({ ...props }, ref) => <thead ref={ref} {...props} />
)
TableHeader.displayName = "TableHeader"

const TableBody = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(
    ({ ...props }, ref) => <tbody ref={ref} {...props} />
)
TableBody.displayName = "TableBody"

const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
    ({ ...props }, ref) => <tr ref={ref} {...props} />
)
TableRow.displayName = "TableRow"

const TableHead = React.forwardRef<HTMLTableCellElement, React.ThHTMLAttributes<HTMLTableCellElement>>(
    ({ ...props }, ref) => <th ref={ref} {...props} />
)
TableHead.displayName = "TableHead"

const TableCell = React.forwardRef<HTMLTableCellElement, React.TdHTMLAttributes<HTMLTableCellElement>>(
    ({ ...props }, ref) => <td ref={ref} {...props} />
)
TableCell.displayName = "TableCell"

export { Table, TableHeader, TableBody, TableRow, TableHead, TableCell }
