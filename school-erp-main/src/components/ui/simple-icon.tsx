// File: src/components/ui/simple-icon.tsx
"use client";

// This is the VERIFIED correct import from the library.
import {
  siFacebook,
  siX,
  type SimpleIcon
} from 'simple-icons';

interface SimpleIconProps extends React.SVGProps<SVGSVGElement> {
  slug: string;
  size?: number;
}

const icons: { [key: string]: SimpleIcon } = {
  facebook: siFacebook,
  x: siX,
 // Use the correct variable here.
};

export function SimpleIcon({ slug, size = 24, ...props }: SimpleIconProps) {
  const icon = icons[slug.toLowerCase()];

  if (!icon) {
    return null;
  }

  return (
    <svg
      role="img"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <title>{icon.title}</title>
      <path d={icon.path} />
    </svg>
  );
}