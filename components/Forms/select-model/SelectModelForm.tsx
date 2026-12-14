"use client";
import * as React from "react";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RootState } from "@/lib/redux/store";
import { useSelector } from "react-redux";
import { cn } from "@/lib/utils";

interface SelectModelFormProps {
  selectedModel: string;
  setSelectedModel: React.Dispatch<React.SetStateAction<string>>;
  models: {
    name: string;
    value: string;
    isReasoningAvailable: boolean;
    provider: string;
    icon: React.ElementType;
  }[];
}

export function SelectModelForm({
  selectedModel,
  setSelectedModel,
  models,
}: SelectModelFormProps) {
  const isDarkMode = useSelector((state: RootState) => state.theme.isDarkMode);
  return (
    <Select
      onValueChange={(value) => setSelectedModel(value)}
      defaultValue={selectedModel}
    >
      <SelectTrigger
        className={cn(
          "max-w-[100%] cursor-pointer bg-background! font-bold",
          isDarkMode ? "dark" : ""
        )}
      >
        <SelectValue placeholder="Select a model" />
      </SelectTrigger>

      {/* Applying dark class separately becuase radix portal is used inside SelectContent */}
      <SelectContent
        className={cn(
          "sm:max-w-[100%] max-w-[300px] bg-background! font-bold",
          isDarkMode ? "dark" : ""
        )}
      >
        <SelectGroup
          className={cn(
            "bg-background! flex flex-col gap-4",
            isDarkMode ? "dark" : ""
          )}
        >
          <SelectLabel>Models</SelectLabel>
          {models.map((model) => (
            <SelectItem
              key={model.value}
              value={model.value}
              className={cn(
                "cursor-pointer transition-colors duration-200 font-bold text-foreground!",
                isDarkMode ? "dark" : "",
                selectedModel === model.value
                  ? "bg-accent text-accent-foreground hover:bg-accent!"
                  : ""
              )}
            >
              <model.icon
                className={cn(
                  "w-4 h-4",
                  selectedModel === model.value
                    ? "text-primary!"
                    : "text-foreground"
                )}
              />
              <span
                className={cn(
                  "flex items-center gap-2",
                  selectedModel === model.value
                    ? "text-primary!"
                    : "text-foreground"
                )}
              >
                {model.name}
              </span>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
