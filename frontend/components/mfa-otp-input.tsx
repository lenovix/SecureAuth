"use client";

import React from "react";
import { OTPInput, SlotProps } from "input-otp";
import { cn } from "@/lib/utils";

interface MFAOtpInputProps {
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
  disabled?: boolean;
}

export function MFAOtpInput({
  value,
  onChange,
  maxLength = 6,
  disabled = false,
}: MFAOtpInputProps) {
  return (
    <OTPInput
      maxLength={maxLength}
      value={value}
      onChange={onChange}
      disabled={disabled}
      containerClassName="flex items-center gap-2 justify-center"
      render={({ slots }) => (
        <div className="flex gap-2">
          {slots.map((slot, idx) => (
            <Slot key={idx} {...slot} />
          ))}
        </div>
      )}
    />
  );
}

function Slot(props: SlotProps) {
  return (
    <div
      className={cn(
        "relative w-11 h-12 text-xl font-semibold flex items-center justify-center rounded-md border border-input bg-background text-foreground transition-all duration-150",
        props.isActive && "border-ring ring-2 ring-ring/30",
        props.char && "border-primary bg-accent/50",
      )}
    >
      {props.char}
      {props.hasFakeCaret && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-0.5 h-6 bg-primary animate-pulse" />
        </div>
      )}
    </div>
  );
}
