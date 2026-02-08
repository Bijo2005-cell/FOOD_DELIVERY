import * as React from "react"
import { cn } from "@/lib/utils"
import { X } from "lucide-react"

const SheetContext = React.createContext({})

const Sheet = ({ open, onOpenChange, children }) => {
  const [isOpen, setIsOpen] = React.useState(open || false)
  const handleOpen = (val) => {
      setIsOpen(val)
      if(onOpenChange) onOpenChange(val)
  }
  
  // Update internal state if prop changes
  React.useEffect(() => { if (open !== undefined) setIsOpen(open) }, [open])

  return (
    <SheetContext.Provider value={{ isOpen, setIsOpen: handleOpen }}>
      {children}
    </SheetContext.Provider>
  )
}

const SheetTrigger = ({ asChild, children, className }) => {
  const { setIsOpen } = React.useContext(SheetContext)
  return <div onClick={() => setIsOpen(true)} className={className}>{children}</div>
}

const SheetContent = ({ side = "right", className, children }) => {
  const { isOpen, setIsOpen } = React.useContext(SheetContext)
  if (!isOpen) return null
  return (
    <div className="fixed inset-0 z-50 flex bg-black/80">
      <div className={cn("fixed z-50 gap-4 bg-background p-6 shadow-lg transition ease-in-out data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:duration-300 data-[state=open]:duration-500 inset-y-0 right-0 h-full w-3/4 border-l sm:max-w-sm", className)}>
        <button className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary" onClick={() => setIsOpen(false)}>
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </button>
        {children}
      </div>
    </div>
  )
}

export { Sheet, SheetTrigger, SheetContent }