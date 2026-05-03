import { forwardRef, memo, useState } from "react";
import { Menu, Plus, UserCircle2 } from "lucide-react";
import { SearchBar } from "@/components/molecules/SearchBar/SearchBar";
import { Button } from "@/components/atoms/Button/Button";
import { IconButton } from "@/components/atoms/IconButton/IconButton";
import { ThemeToggle } from "@/components/atoms/ThemeToggle/ThemeToggle";
import type { TopNavProps } from "./TopNav.types";

/**
 * TopNav — product header. Hosts mobile menu toggle, app search, theme
 * toggle, profile, and the primary "Create Project" CTA. Sticks to the top
 * of the viewport so search is always reachable.
 */
export const TopNav = memo(
  forwardRef<HTMLElement, TopNavProps>(function TopNav(
    {
      searchValue,
      onSearchChange,
      onCreateProject,
      onMobileMenuToggle,
      className,
    },
    ref
  ) {
    const [internal, setInternal] = useState("");
    const value = searchValue ?? internal;
    const setValue = (next: string) => {
      if (onSearchChange) onSearchChange(next);
      else setInternal(next);
    };

    return (
      <header
        ref={ref}
        className={[
          "sticky top-0 z-20 flex items-center gap-[var(--space-4)]",
          "border-b border-[var(--site-border)] bg-[var(--site-surface)]",
          "px-[var(--space-6)] py-[var(--space-3)]",
          className ?? "",
        ]
          .join(" ")
          .trim()}
      >
        <IconButton
          label="Open navigation"
          icon={<Menu size={20} strokeWidth={1.75} aria-hidden="true" />}
          variant="ghost"
          size="md"
          onClick={onMobileMenuToggle}
          className="md:hidden"
        />

        <div className="w-full max-w-[420px]">
          <SearchBar
            placeholder="Search projects, nodes, flows…"
            value={value}
            onValueChange={setValue}
            label="Global search"
            labelHidden
          />
        </div>

        <div className="ms-auto flex items-center gap-[var(--space-2)]">
          <ThemeToggle />
          <IconButton
            label="Your profile"
            icon={<UserCircle2 size={22} strokeWidth={1.5} aria-hidden="true" />}
            variant="ghost"
            size="md"
          />
          <Button
            variant="primary"
            size="md"
            onClick={onCreateProject}
            leftIcon={<Plus size={16} strokeWidth={2} aria-hidden="true" />}
          >
            Create project
          </Button>
        </div>
      </header>
    );
  })
);
TopNav.displayName = "TopNav";
