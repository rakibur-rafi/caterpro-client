import type { ComponentProps } from "react"
import { Select as SelectPrimitive } from "@base-ui/react/select"
import { cn } from "cn"

function Select(props: SelectPrimitive.Root.Props<string>) {
  return <SelectPrimitive.Root {...props} />
}

function SelectTrigger({ className, children, ...props }: SelectPrimitive.Trigger.Props) {
  return (
    <SelectPrimitive.Trigger
      className={cn(
        "group/select-trigger inline-flex min-h-9 w-full items-center justify-between gap-2 rounded-lg border border-[#D9E0D8] bg-white px-3 text-sm font-medium text-[#10233A] shadow-[0_1px_2px_rgba(6,27,49,0.04)] outline-none transition-[border-color,box-shadow] duration-200 hover:border-[#2B8A61]/60 focus-visible:border-[#2B8A61] focus-visible:ring-2 focus-visible:ring-[#2B8A61]/20 data-[popup-open]:border-[#2B8A61] data-[popup-open]:ring-2 data-[popup-open]:ring-[#2B8A61]/15 disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0",
        className,
      )}
      data-slot="select-trigger"
      {...props}
    >
      {children}
      <SelectPrimitive.Icon className="text-[#6B7A89] transition-transform duration-200 group-data-[popup-open]/select-trigger:rotate-180">
        <svg aria-hidden="true" fill="none" viewBox="0 0 16 16" className="size-4">
          <path d="m4 6 4 4 4-4" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" />
        </svg>
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

function SelectValue(props: SelectPrimitive.Value.Props) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />
}

type SelectContentProps = ComponentProps<typeof SelectPrimitive.Popup> & { sideOffset?: number }

function SelectContent({ className, children, sideOffset = 6, ...props }: SelectContentProps) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner className="z-50" sideOffset={sideOffset}>
        <SelectPrimitive.Popup
          className={cn(
            "max-h-[var(--available-height)] min-w-[var(--anchor-width)] overflow-y-auto rounded-xl border border-[#D9E0D8] bg-white p-1.5 text-[#10233A] shadow-[0_12px_32px_rgba(6,27,49,0.16)] outline-none",
            className,
          )}
          data-slot="select-content"
          {...props}
        >
          <SelectPrimitive.List>{children}</SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

function SelectItem({ className, children, ...props }: SelectPrimitive.Item.Props) {
  return (
    <SelectPrimitive.Item
      className={cn(
        "relative flex min-h-10 w-full cursor-default items-center rounded-lg py-2 pr-9 pl-3 text-sm outline-none select-none data-[highlighted]:bg-[#EEF4EE] data-[highlighted]:text-[#10233A] data-[selected]:font-semibold data-[selected]:text-[#247A54] data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className,
      )}
      data-slot="select-item"
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute right-3 inline-flex items-center text-[#2B8A61]">
        <svg aria-hidden="true" fill="none" viewBox="0 0 16 16" className="size-4">
          <path d="m3.5 8.25 3 3 6-6" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" />
        </svg>
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

export { Select, SelectContent, SelectItem, SelectTrigger, SelectValue }
