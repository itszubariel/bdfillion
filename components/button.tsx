import type { ComponentProps } from "react";

const looks = {
  main: "bg-accent text-ink shadow-[inset_0_-7px_0_var(--color-accent-deep)] hover:bg-[#e4d8ff] active:shadow-[inset_0_-2px_0_var(--color-accent-deep)]",
  plain:
    "bg-[#322d3f] text-foam shadow-[inset_0_-5px_0_#17141e] hover:bg-[#443d56] active:shadow-none",
};

const sizes = {
  large: "min-h-18 px-8 pb-2 text-5xl",
  normal: "min-h-13 px-5 pb-1 text-2xl",
};

interface ButtonProps extends Omit<ComponentProps<"button">, "className"> {
  look?: keyof typeof looks;
  size?: keyof typeof sizes;
}

export function Button({
  look = "plain",
  size = "normal",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <span className="inline-flex focus-within:has-focus-visible:outline-3 focus-within:has-focus-visible:outline-offset-2 focus-within:has-focus-visible:outline-foam">
      <button
        type={type}
        className={`notch w-full cursor-pointer outline-none active:translate-y-0.5 aria-disabled:cursor-progress aria-disabled:opacity-60 ${looks[look]} ${sizes[size]}`}
        {...props}
      />
    </span>
  );
}
