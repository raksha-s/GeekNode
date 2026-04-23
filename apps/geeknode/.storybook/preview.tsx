import type { Preview, Decorator } from "@storybook/react-vite";
import { useEffect } from "react";
import "../src/main.css";

const ThemeDecorator: Decorator = (Story, context) => {
  const theme = context.globals.theme as "light" | "dark";
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    return () => {
      root.removeAttribute("data-theme");
    };
  }, [theme]);
  return (
    <div className="bg-[var(--site-bg)] text-[var(--site-fg)] min-h-[100svh] p-[var(--space-6)]">
      <Story />
    </div>
  );
};

const preview: Preview = {
  decorators: [ThemeDecorator],
  globalTypes: {
    theme: {
      description: "GeekNode theme",
      defaultValue: "light",
      toolbar: {
        title: "Theme",
        icon: "circlehollow",
        items: [
          { value: "light", title: "Light", icon: "sun" },
          { value: "dark", title: "Dark", icon: "moon" },
        ],
        dynamicTitle: true,
      },
    },
  },
  parameters: {
    a11y: { test: "todo" },
    layout: "centered",
    viewport: {
      viewports: {
        mobile: { name: "Mobile", styles: { width: "375px", height: "812px" } },
        tablet: { name: "Tablet", styles: { width: "768px", height: "1024px" } },
        desktop: { name: "Desktop", styles: { width: "1280px", height: "800px" } },
        wide: { name: "Wide", styles: { width: "1536px", height: "900px" } },
      },
    },
  },
};

export default preview;
