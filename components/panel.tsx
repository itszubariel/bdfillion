import type { ReactNode } from "react";

export function Panel({ children }: { children: ReactNode }) {
  return (
    <div className="notch bg-panel-edge p-1 animate-card-in">
      <div className="notch bg-panel px-5 py-6 sm:px-8 sm:py-7">{children}</div>
    </div>
  );
}
