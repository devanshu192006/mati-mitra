import type { SVGProps } from "react";

export function MaatiMitraLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 22c-3 0-5.5-1.5-7-4s-1.5-5.5-1.5-7S5.5 5.5 7 4s5-1.5 7-1.5 5.5 1.5 7 4-1.5 5.5-1.5 7" />
      <path d="M12 22V2" />
      <path d="M12 22c3.5 0 6.5-1.5 8-4" />
      <path d="M4 14c0 2.5 2 5 8 5s8-2.5 8-5" />
    </svg>
  );
}
