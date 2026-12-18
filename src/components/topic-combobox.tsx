"use client";

import { useState } from "react";
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { CatalogSubject } from "@/lib/types";

/** Searchable topic picker. Only lists the topics passed in (one subject's topics). */
export function TopicCombobox({
  topics,
  value,
  onChange,
  disabled,
  id,
  invalid,
  placeholder = "Choose a topic",
}: {
  placeholder?: string;
  topics: CatalogSubject["topics"];
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
  id?: string;
  invalid?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const selected = topics.find((t) => t.id === value);

  return (
    <Popover open={open} onOpenChange={setOpen} modal>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-invalid={invalid}
          disabled={disabled}
          className="h-8 w-full min-w-0 flex-1 pointer-coarse:h-10 shrink justify-between rounded-lg border border-input bg-transparent px-2.5 font-normal hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:bg-input/30"
        >
          <span className={cn("truncate", !selected && "text-muted-foreground")}>
            {selected ? `${selected.number}. ${selected.name}` : placeholder}
          </span>
          <ChevronsUpDownIcon className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) p-0" align="start">
        <Command>
          <CommandInput placeholder="Search topics…" />
          <CommandList>
            <CommandEmpty>No topic found.</CommandEmpty>
            <CommandGroup>
              {topics.map((t) => (
                <CommandItem
                  key={t.id}
                  value={`${t.number} ${t.name}`}
                  onSelect={() => {
                    onChange(t.id);
                    setOpen(false);
                  }}
                >
                  <CheckIcon className={cn(value === t.id ? "opacity-100" : "opacity-0")} />
                  <span className="w-6 text-muted-foreground tabular-nums">{t.number}</span>
                  <span className="truncate">{t.name}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
