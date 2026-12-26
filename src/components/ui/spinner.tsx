import { Icon } from "@/components/icons/Icon";
import { cn } from "@/lib/utils"

type SpinnerProps = Pick<
  React.ComponentProps<"span">,
  "aria-hidden" | "aria-label" | "className"
>;

function Spinner({ className, ...props }: SpinnerProps) {
  return (
    <Icon name="loader-circle" data-slot="spinner" aria-label="Loading" className={cn("size-4 animate-spin", className)} {...props} />
  )
}

export { Spinner }
