import type { ImgHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A generic Android handset drawn in CSS around a real app screenshot.
 *
 * Geometry is in logical points: a 360 × 800 screen (the screenshots are
 * 540 × 1200, the same 9:20 ratio, so nothing is cropped) inside a 380 × 820
 * case with a centred punch-hole camera and two right-side buttons. It is an
 * approximation of a modern Android phone, not a specific model, and carries
 * no manufacturer marks. Everything scales with the element's width.
 */
export default function PhoneFrame({
  className,
  children,
  ...img
}: ImgHTMLAttributes<HTMLImageElement> & { className?: string; children?: ReactNode }) {
  return (
    <div className={cn("phone", className)}>
      <span className="phone-btn phone-btn--power" aria-hidden />
      <span className="phone-btn phone-btn--volume" aria-hidden />
      <div className="phone-screen">
        {children ?? (
          // eslint-disable-next-line jsx-a11y/alt-text -- alt arrives via props
          <img {...img} />
        )}
      </div>
      <span className="phone-camera" aria-hidden />
    </div>
  );
}
