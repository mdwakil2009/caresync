"use client";

import * as React from "react";
import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import { cn } from "cn";

const TooltipProvider = BaseTooltip.Provider;
const Tooltip = BaseTooltip.Root;

function TooltipTrigger(props: React.ComponentProps<typeof BaseTooltip.Trigger>) {
  return <BaseTooltip.Trigger {...props} />;
}

function TooltipContent({
  className,
  side = "top",
  sideOffset = 10,
  ...props
}: React.ComponentProps<typeof BaseTooltip.Popup> & {
  side?: "top" | "bottom" | "left" | "right";
  sideOffset?: number;
}) {
  return (
    <BaseTooltip.Portal>
      <BaseTooltip.Positioner side={side} sideOffset={sideOffset}>
        <BaseTooltip.Popup
          className={cn(
            "z-50 overflow-hidden rounded-lg border border-white/10 bg-[#16303f] px-2.5 py-1.5 text-xs font-medium text-white shadow-[0_12px_30px_-12px_rgba(22,48,63,0.6)]",
            "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
            "data-ending-style:scale-95 data-ending-style:opacity-0",
            "transition-[transform,opacity] duration-150",
            className,
          )}
          {...props}
        />
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
