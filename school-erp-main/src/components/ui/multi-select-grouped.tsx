"use client";

import * as React from "react";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Command as CommandPrimitive } from "cmdk";

// Define the shape for a single option
interface Option {
  value: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
}

// Define the shape for a group of options
interface OptionGroup {
  label: string;
  options: Option[];
}

// Define the props for our new component
interface MultiSelectGroupedProps {
  options: OptionGroup[];
  selected: string[];
  onChange: React.Dispatch<React.SetStateAction<string[]>>;
  placeholder?: string;
  className?: string;
}

export function MultiSelectGrouped({
  options,
  selected,
  onChange,
  className,
  placeholder = "Select options...",
  ...props
}: MultiSelectGroupedProps) {
  const [open, setOpen] = React.useState(false);
  const [inputValue, setInputValue] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Flatten all options from all groups for easy lookup
  const allOptions = React.useMemo(() => options.flatMap(group => group.options), [options]);
  const selectedOptions = allOptions.filter(option => selected.includes(option.value));

  const handleSelect = (value: string) => {
    onChange(prev =>
      prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]
    );
    setInputValue("");
  };

  const handleRemove = (value: string) => {
    onChange(prev => prev.filter(v => v !== value));
  };

  return (
    <Command
      {...props}
      onKeyDown={(e) => {
        if (e.key === "Backspace" && !inputValue && selected.length > 0) {
          handleRemove(selected[selected.length - 1]);
        }
      }}
      className={cn("overflow-visible bg-transparent", className)}
    >
      <div className="group rounded-md border border-input px-3 py-2 text-sm ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
        <div className="flex flex-wrap gap-1">
          {/* Renders the selected items as badges */}
          {selectedOptions.map(option => (
            <Badge
              key={option.value}
              variant="secondary"
              className="rounded-sm px-2 py-1 font-normal"
            >
              {option.label}
              <button
                className="ml-1 rounded-full outline-none ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2"
                onMouseDown={e => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onClick={() => handleRemove(option.value)}
              >
                <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
              </button>
            </Badge>
          ))}
          <CommandPrimitive.Input
            ref={inputRef}
            value={inputValue}
            onValueChange={setInputValue}
            onBlur={() => setOpen(false)}
            onFocus={() => setOpen(true)}
            placeholder={placeholder}
            className="ml-2 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
          />
        </div>
      </div>
      <div className="relative mt-2">
        <CommandList>
          {open && options.length > 0 ? (
            <div className="absolute top-0 z-10 w-full rounded-md border bg-popover text-popover-foreground shadow-md outline-none animate-in">
              {options.map(group => (
                <CommandGroup
                  key={group.label}
                  heading={group.label}
                  className="p-1"
                >
                  {group.options.map(option => (
                    <CommandItem
                      key={option.value}
                      onMouseDown={e => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      onSelect={() => handleSelect(option.value)}
                      className={cn(
                        "cursor-pointer",
                        selected.includes(option.value) ? "font-bold" : ""
                      )}
                    >
                      {option.label}
                    </CommandItem>
                  ))}
                </CommandGroup>
              ))}
            </div>
          ) : null}
        </CommandList>
      </div>
    </Command>
  );
}
