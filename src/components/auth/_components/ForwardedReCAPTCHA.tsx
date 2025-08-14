// src/components/auth/_components/ForwardedReCAPTCHA.tsx
"use client";

import React, { forwardRef } from 'react';
import ReCAPTCHA, { ReCAPTCHAProps } from "react-google-recaptcha";

/**
 * This is a wrapper component that uses `React.forwardRef` to correctly
 * pass a ref down to the `react-google-recaptcha` component.
 * This is the definitive way to solve the TypeScript error when using this
 * library with `next/dynamic`.
 */
const ForwardedReCAPTCHA = forwardRef<ReCAPTCHA, ReCAPTCHAProps>((props, ref) => (
  <ReCAPTCHA
    ref={ref}
    {...props}
  />
));

// Add a display name for better debugging in React DevTools
ForwardedReCAPTCHA.displayName = 'ForwardedReCAPTCHA';

export default ForwardedReCAPTCHA;