import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { PageLayout } from "./PageLayout";

function Harness() {
  const root = createRootRoute({
    component: () => (
      <PageLayout>
        <Outlet />
      </PageLayout>
    ),
  });
  const index = createRoute({
    getParentRoute: () => root,
    path: "/",
    component: () => (
      <div className="space-y-[var(--space-4)]">
        <h1 className="font-display text-[var(--font-size-40)] leading-tight">
          Hey there, <em className="italic">designer</em>
        </h1>
        <p className="text-body-md text-[var(--site-fg-muted)]">
          Dashboard content goes here.
        </p>
      </div>
    ),
  });
  const router = createRouter({
    routeTree: root.addChildren([index]),
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  return <RouterProvider router={router} />;
}

const meta: Meta<typeof Harness> = {
  title: "Organisms/PageLayout",
  component: Harness,
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof Harness>;

export const Default: Story = {};
export const DarkMode: Story = { globals: { theme: "dark" } };
