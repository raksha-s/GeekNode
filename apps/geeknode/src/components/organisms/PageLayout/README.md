# PageLayout

Default app chrome: Sidebar + TopNav + main content area. Used by dashboard and project detail routes. The wizard flow uses `SplitLayout`; loading/empty states use `CenteredLayout`.

## Usage

```tsx
<PageLayout>
  <Dashboard />
</PageLayout>
```

Override the header with `topNav`:

```tsx
<PageLayout topNav={<ProjectHeader />}>...</PageLayout>
```
