import { type ReactNode, useEffect, useRef } from "react";

export function BottomBar({
  children,
  leaving = false,
}: {
  children: ReactNode;
  leaving?: boolean;
}) {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const view = window.visualViewport;
    if (!view) return;
    const lift = () => {
      const covered = Math.max(0, innerHeight - view.height - view.offsetTop);
      bar.current?.style.setProperty("bottom", `${covered}px`);
    };
    lift();
    view.addEventListener("resize", lift);
    view.addEventListener("scroll", lift);
    return () => {
      view.removeEventListener("resize", lift);
      view.removeEventListener("scroll", lift);
    };
  }, []);

  return (
    <div
      ref={bar}
      className="fixed inset-x-0 bottom-0 z-10 bg-linear-to-t from-field via-field/85 to-transparent pt-12"
    >
      <div
        className={`mx-auto w-[min(100%-1.5rem,44rem)] pb-4 sm:pb-7 ${leaving ? "animate-down-gone" : "animate-bar-in"}`}
      >
        {children}
      </div>
    </div>
  );
}
