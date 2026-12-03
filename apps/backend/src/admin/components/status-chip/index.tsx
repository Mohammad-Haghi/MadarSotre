import { Badge, clx } from "@medusajs/ui";
import type { ComponentProps } from "react";

type StatusChipProps = Omit<
  ComponentProps<typeof Badge>,
  "size" | "rounded" | "asChild"
>;

export const StatusChip = ({ className, ...props }: StatusChipProps) => (
  <Badge
    {...props}
    size="2xsmall"
    rounded="full"
    className={clx("w-fit shrink-0 whitespace-nowrap", className)}
  />
);
