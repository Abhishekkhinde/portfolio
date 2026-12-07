import { forwardRef, useState, type FormEvent } from "react";
import { ArrowUp, Sparkles } from "lucide-react";
import clsx from "clsx";

type Props = { onSubmit: (value: string) => void; placeholder: string; disabled?: boolean; size?: "lg" | "md" };

/** Prompt box with a gradient ring on focus, like an AI chat input. */
export const PromptInput = forwardRef<HTMLInputElement, Props>(function PromptInput(
  { onSubmit, placeholder, disabled, size = "md" },
  ref,
) {
  const [value, setValue] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!value.trim() || disabled) return;
    onSubmit(value);
    setValue("");
  };

  return (
    <form onSubmit={submit} className="group relative rounded-2xl p-px">
      <div className="ai-gradient absolute inset-0 rounded-2xl opacity-25 blur-[1px] transition-opacity duration-300 group-focus-within:opacity-100" />
      <div className="relative flex items-center gap-3 rounded-[15px] bg-white px-4 dark:bg-[#0f0f12]">
        <Sparkles size={size === "lg" ? 18 : 16} className="shrink-0 text-violet-500" />
        <input
          ref={ref}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          aria-label="Ask a question about me"
          className={clsx(
            "w-full bg-transparent text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-white dark:placeholder:text-zinc-500",
            size === "lg" ? "py-4 text-base" : "py-3 text-sm",
          )}
          style={{ boxShadow: "none" }}
        />
        <button
          type="submit"
          disabled={!value.trim() || disabled}
          aria-label="Send"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-zinc-900 text-white transition disabled:opacity-30 dark:bg-white dark:text-zinc-900"
        >
          <ArrowUp size={16} />
        </button>
      </div>
    </form>
  );
});
