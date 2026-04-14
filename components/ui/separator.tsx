import * as React from "react"

function Separator({ className = '', style, ...props }: React.HTMLAttributes<HTMLHRElement>) {
    return <hr className={`separator ${className}`} style={style} {...props} />
}

export { Separator }
