import { ScrollArea as ScrollAreaPrimitive } from "radix-ui"
import { cn } from "@/lib/utils"

export function ScrollBar({ className, orientation = "vertical" }: { className?: string; orientation?: "vertical" | "horizontal" }) {
  return (
    <ScrollAreaPrimitive.ScrollAreaScrollbar
      orientation={orientation}
      className={cn("flex touch-none p-0.5 transition-opacity select-none", orientation === "vertical" ? "h-full w-2.5" : "h-2.5 flex-col", className)}
    >
      <ScrollAreaPrimitive.ScrollAreaThumb className="relative flex-1 rounded-full bg-[#d4d4d4] hover:bg-[#bdbdbd]" />
    </ScrollAreaPrimitive.ScrollAreaScrollbar>
  )
}

export function Scroll({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <ScrollAreaPrimitive.Root className={cn("relative overflow-hidden", className)}>
      <ScrollAreaPrimitive.Viewport className="h-full w-full [&>div]:block!">{children}</ScrollAreaPrimitive.Viewport>
      <ScrollBar />
    </ScrollAreaPrimitive.Root>
  )
}
