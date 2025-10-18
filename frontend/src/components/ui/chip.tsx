import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const chipVariants = cva(
  "inline-flex items-center justify-center rounded-full font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        solid: "bg-primary text-primary-foreground hover:bg-primary-hover",
        outline: "border-2 border-primary text-primary bg-transparent hover:bg-primary/10",
        "solid-success": "bg-success-color text-white hover:bg-success-color/90",
        "outline-success": "border-2 border-success-color text-success-color bg-transparent hover:bg-success-color/10",
        "solid-warning": "bg-warn-color text-white hover:bg-warn-color/90",
        "outline-warning": "border-2 border-warn-color text-warn-color bg-transparent hover:bg-warn-color/10",
        "solid-danger": "bg-danger-color text-white hover:bg-danger-color/90",
        "outline-danger": "border-2 border-danger-color text-danger-color bg-transparent hover:bg-danger-color/10",
        "solid-direct": "bg-tone-direct text-white hover:bg-tone-direct/90",
        "outline-direct": "border-2 border-tone-direct text-tone-direct bg-transparent hover:bg-tone-direct/10",
        "solid-diplomatic": "bg-tone-diplomatic text-white hover:bg-tone-diplomatic/90",
        "outline-diplomatic": "border-2 border-tone-diplomatic text-tone-diplomatic bg-transparent hover:bg-tone-diplomatic/10",
        "solid-data-led": "bg-tone-data-led text-white hover:bg-tone-data-led/90",
        "outline-data-led": "border-2 border-tone-data-led text-tone-data-led bg-transparent hover:bg-tone-data-led/10",
      },
      size: {
        sm: "h-6 px-2 text-xs",
        md: "h-7 px-3 text-sm",
        lg: "h-8 px-4 text-sm",
      },
    },
    defaultVariants: {
      variant: "solid",
      size: "md",
    },
  }
);

export interface ChipProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof chipVariants> {
  onRemove?: () => void;
}

const Chip = React.forwardRef<HTMLDivElement, ChipProps>(
  ({ className, variant, size, onRemove, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(chipVariants({ variant, size, className }))}
        {...props}
      >
        {children}
        {onRemove && (
          <button
            onClick={onRemove}
            className="ml-1.5 rounded-full hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white"
            aria-label="Remove"
          >
            <svg
              className="h-3 w-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </div>
    );
  }
);
Chip.displayName = "Chip";

export { Chip, chipVariants };
