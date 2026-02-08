import * as React from "react"
import { cn } from "@/lib/utils"
import { Check, ChevronDown } from "lucide-react"

// Create a Context to share state between Select, Trigger, and Items
const SelectContext = React.createContext(null)

const Select = ({ children, onValueChange, value }) => {
  const [open, setOpen] = React.useState(false)

  return (
    <SelectContext.Provider value={{ open, setOpen, value, onValueChange }}>
      <div className="relative w-full">{children}</div>
    </SelectContext.Provider>
  )
}

const SelectTrigger = ({ className, children }) => {
  const { open, setOpen } = React.useContext(SelectContext)
  return (
    <button
      type="button"
      onClick={() => setOpen(!open)}
      className={cn(
        "flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
    >
      {children}
      <ChevronDown className="h-4 w-4 opacity-50" />
    </button>
  )
}

const SelectValue = ({ placeholder }) => {
  const { value } = React.useContext(SelectContext)
  // Display the selected value or the placeholder
  return <span>{value ? value.charAt(0).toUpperCase() + value.slice(1) : placeholder}</span>
}

const SelectContent = ({ children, className }) => {
  const { open } = React.useContext(SelectContext)
  if (!open) return null
  
  return (
    <div className={cn("absolute z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md animate-inZW fade-in-80 w-full mt-1 bg-white", className)}>
      <div className="p-1">{children}</div>
    </div>
  )
}

const SelectItem = ({ value, children, className }) => {
  const { onValueChange, setOpen, value: selectedValue } = React.useContext(SelectContext)
  return (
    <div
      className={cn(
        "relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50 hover:bg-slate-100 cursor-pointer",
        className
      )}
      onClick={() => {
        onValueChange(value)
        setOpen(false)
      }}
    >
      <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
        {value === selectedValue && <Check className="h-4 w-4" />}
      </span>
      {children}
    </div>
  )
}

export { Select, SelectContent, SelectItem, SelectTrigger, SelectValue }