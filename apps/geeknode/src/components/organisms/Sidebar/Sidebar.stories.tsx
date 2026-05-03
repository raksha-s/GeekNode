import type { Meta, StoryObj } from "@storybook/react-vite";
import { FolderKanban, Bookmark, Clock, Trash2 } from "lucide-react";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { Sidebar } from "./Sidebar";
import type { SidebarItem } from "./Sidebar.types";

const items: readonly SidebarItem[] = [
  { id: "projects", label: "Projects", to: "/", icon: FolderKanban },
  { id: "bookmarked", label: "Bookmarked", to: "/bookmarked", icon: Bookmark },
  { id: "recent", label: "Recent Activity", to: "/recent", icon: Clock, badge: 3 },
  { id: "trash", label: "Trash", to: "/trash", icon: Trash2 },
];

function SidebarHarness({ initialPath }: { initialPath: string }) {
  const rootRoute = createRootRoute({
    component: () => (
      <div className="flex min-h-svh">
        <Sidebar items={items} />
        <main className="flex-1 p-[var(--space-8)]">
          <Outlet />
        </main>
      </div>
    ),
  });
  const makeRoute = (path: string) =>
    createRoute({
      getParentRoute: () => rootRoute,
      path,
      component: () => (
        <p className="text-body-md text-[var(--site-fg-muted)]">Route: {path}</p>
      ),
    });
  const routeTree = rootRoute.addChildren([
    makeRoute("/"),
    makeRoute("/bookmarked"),
    makeRoute("/recent"),
    makeRoute("/trash"),
  ]);
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [initialPath] }),
  });
  return <RouterProvider router={router} />;
}

const meta: Meta<typeof SidebarHarness> = {
  title: "Organisms/Sidebar",
  component: SidebarHarness,
  parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj<typeof SidebarHarness>;

export const Default: Story = { args: { initialPath: "/" } };
export const OnRecent: Story = { args: { initialPath: "/recent" } };
export const DarkMode: Story = {
  args: { initialPath: "/" },
  globals: { theme: "dark" },
};
