"use client";
import { Icon } from "@/components/icons/Icon";

import * as React from "react"
import { Toast as KeastPrimitive } from "@base-ui/react/toast"
import { cn } from "@/lib/utils"

import { Button } from "@/components/ui/button"

const toast = KeastPrimitive.createToastManager()

function KeastPenyedia({ ...props }: KeastPrimitive.Provider.Props) {
  return <KeastPrimitive.Provider {...props} />
}

function KeastPortal({ ...props }: KeastPrimitive.Portal.Props) {
  return <KeastPrimitive.Portal data-slot="toast-portal" {...props} />
}

function KeastViewport({ className, ...props }: KeastPrimitive.Viewport.Props) {
  return (
    <KeastPrimitive.Viewport
      data-slot="toast-viewport"
      className={cn(
        "pointer-events-none fixed inset-x-4 bottom-4 z-50 mx-auto w-auto max-w-sm outline-none sm:right-4 sm:left-auto sm:mx-0 sm:w-full",
        className
      )}
      {...props}
    />
  )
}

function Keast({ className, ...props }: KeastPrimitive.Root.Props) {
  return (
    <KeastPrimitive.Root
      data-slot="toast"
      className={cn(
        "group/toast pointer-events-auto absolute right-0 bottom-0 z-[calc(1000-var(--toast-index))] w-full origin-bottom rounded-2xl border bg-popover text-popover-foreground shadow-lg will-change-transform outline-none select-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "[--gap:0.75rem] [--height:var(--toast-frontmost-height,var(--toast-height))] [--offset-y:calc(var(--toast-offset-y)*-1+calc(var(--toast-index)*var(--gap)*-1)+var(--toast-swipe-movement-y))] [--peek:0.75rem] [--scale:calc(max(0,1-(var(--toast-index)*0.1)))] [--shrink:calc(1-var(--scale))]",
        "h-(--height) [transform:translateX(var(--toast-swipe-movement-x))_translateY(calc(var(--toast-swipe-movement-y)-(var(--toast-index)*var(--peek))-(var(--shrink)*var(--height))))_scale(var(--scale))] [transition:transform_500ms_cubic-bezier(0.22,1,0.36,1),opacity_500ms,height_150ms]",
        "after:absolute after:top-full after:left-0 after:h-[calc(var(--gap)+1px)] after:w-full after:content-['']",
        "data-expanded:h-(--toast-height) data-expanded:[transform:translateX(var(--toast-swipe-movement-x))_translateY(var(--offset-y))]",
        "data-limited:opacity-0 data-starting-style:[transform:translateY(150%)]",
        "[&[data-ending-style]:not([data-limited]):not([data-swipe-direction])]:[transform:translateY(150%)]",
        "data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
        "data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
        "data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
        "data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]",
        "data-expanded:data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+150%))]",
        "data-expanded:data-ending-style:data-[swipe-direction=left]:[transform:translateX(calc(var(--toast-swipe-movement-x)-150%))_translateY(var(--offset-y))]",
        "data-expanded:data-ending-style:data-[swipe-direction=right]:[transform:translateX(calc(var(--toast-swipe-movement-x)+150%))_translateY(var(--offset-y))]",
        "data-expanded:data-ending-style:data-[swipe-direction=up]:[transform:translateY(calc(var(--toast-swipe-movement-y)-150%))]",
        className
      )}
      {...props}
    />
  )
}

function KeastContent({ className, ...props }: KeastPrimitive.Content.Props) {
  return (
    <KeastPrimitive.Content
      data-slot="toast-content"
      className={cn(
        "flex h-full items-center gap-3 overflow-hidden p-4 transition-opacity duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] data-behind:opacity-0 data-expanded:opacity-100",
        className
      )}
      {...props}
    />
  )
}

function KeastTitle({ className, ...props }: KeastPrimitive.Title.Props) {
  return (
    <KeastPrimitive.Title
      data-slot="toast-title"
      className={cn("text-sm font-medium", className)}
      {...props}
    />
  )
}

function KeastPenerangan({
  className,
  ...props
}: KeastPrimitive.Description.Props) {
  return (
    <KeastPrimitive.Description
      data-slot="toast-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function KeastAction({
  className,
  render = <Button variant="outline" size="sm" />,
  ...props
}: KeastPrimitive.Action.Props) {
  return (
    <KeastPrimitive.Action
      data-slot="toast-action"
      render={render}
      className={cn("shrink-0", className)}
      {...props}
    />
  )
}

function KeastClose({
  className,
  children,
  render = <Button variant="ghost" size="icon-sm" />,
  ...props
}: KeastPrimitive.Close.Props) {
  return (
    <KeastPrimitive.Close
      data-slot="toast-close"
      aria-label="Close toast"
      render={render}
      className={cn(
        "relative shrink-0 text-muted-foreground after:absolute after:-inset-2 after:content-[''] hover:text-foreground",
        className
      )}
      {...props}
    >
      {children ?? (
        <Icon name="x" aria-hidden="true" />
      )}
    </KeastPrimitive.Close>
  )
}

function KeastIcon({ type }: { type: string | undefined }) {
  let icon: React.ReactNode = null

  if (type === "success") {
    icon = (
      <Icon name="circle-check" aria-hidden="true" />
    )
  }

  if (type === "info") {
    icon = (
      <Icon name="info" aria-hidden="true" />
    )
  }

  if (type === "warning") {
    icon = (
      <Icon name="triangle-alert" aria-hidden="true" />
    )
  }

  if (type === "error") {
    icon = (
      <Icon name="octagon-alert" className="text-destructive" aria-hidden="true" />
    )
  }

  if (type === "loading") {
    icon = (
      <Icon name="loader-circle" className="animate-spin" aria-hidden="true" />
    )
  }

  if (!icon) {
    return null
  }

  return (
    <span
      data-slot="toast-icon"
      className="shrink-0 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4"
    >
      {icon}
    </span>
  )
}

function KeastList() {
  const { toasts } = KeastPrimitive.useToastManager()

  return toasts.map((toastItem) => (
    <Keast key={toastItem.id} toast={toastItem}>
      <KeastContent>
        <KeastIcon type={toastItem.type} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <KeastTitle />
          <KeastPenerangan />
        </div>
        <KeastAction />
        <KeastClose />
      </KeastContent>
    </Keast>
  ))
}

function Keaster({
  children,
  toastManager = toast,
  ...props
}: KeastPrimitive.Provider.Props) {
  return (
    <KeastPenyedia toastManager={toastManager} {...props}>
      {children}
      <KeastPortal>
        <KeastViewport>
          <KeastList />
        </KeastViewport>
      </KeastPortal>
    </KeastPenyedia>
  )
}

const createKeastManager = KeastPrimitive.createToastManager
const useKeastManager = KeastPrimitive.useToastManager

export {
  Keaster,
  Keast,
  KeastAction,
  KeastClose,
  KeastContent,
  KeastPenerangan,
  KeastPortal,
  KeastPenyedia,
  KeastTitle,
  KeastViewport,
  createKeastManager,
  toast,
  useKeastManager,
}
