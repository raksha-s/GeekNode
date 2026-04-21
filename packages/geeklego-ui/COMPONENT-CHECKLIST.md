# Geeklego Component Checklist

> Based on [component.gallery/components/](https://component.gallery/components/) — 60 reference components.
> Last updated: 2026-04-05

---

## Summary

| Status | Count |
|---|---|
| ✅ Complete | 58 |
| 🔶 Partial | 0 |
| ❌ Not started | 2 |

---

## Component Gallery Checklist

| # | Component | Status | Geeklego Component(s) | Notes |
|---|---|---|---|---|
| 1 | Accordion | ✅ | `organisms/Accordion` | L3 organism — single/multi, 3 variants, Schema.org FAQPage |
| 2 | Alert | ✅ | `molecules/AlertBanner` | |
| 3 | Avatar | ✅ | `atoms/Avatar` | |
| 4 | Badge | ✅ | `atoms/Badge` | |
| 5 | Breadcrumbs | ✅ | `atoms/BreadcrumbItem` + `molecules/Breadcrumb` | |
| 6 | Button | ✅ | `atoms/Button` | |
| 7 | Button group | ✅ | `molecules/ButtonGroup` | |
| 8 | Card | ✅ | `molecules/Card` | |
| 9 | Carousel | ✅ | `organisms/Carousel` | L3 organism — default/loop variants, arrows/dots/both/none nav, autoPlay, slidesPerView 1–3, loading state, i18n |
| 10 | Checkbox | ✅ | `atoms/Checkbox` | |
| 11 | Color picker | ✅ | `atoms/ColorSwatch` + `organisms/ColorPicker` | L3 organism — 3 variants, 3 sizes, hex/RGB/HSL inputs, hue+alpha sliders, preset swatches, i18n |
| 12 | Combobox | ✅ | `molecules/Combobox` | |
| 13 | Date input | ✅ | `molecules/DateInput` | |
| 14 | Datepicker | ✅ | `organisms/Datepicker` | L3 organism — calendar popup, min/max range, keyboard grid nav, i18n |
| 15 | Drawer | ✅ | `organisms/Drawer` | L3 organism — compound slots (Body, Footer), 4 placements, 5 sizes, loading state, i18n |
| 16 | Dropdown menu | ✅ | `molecules/DropdownMenu` | |
| 17 | Empty state | ✅ | `atoms/EmptyState` | Classified L1 — no component imports (action is a ReactNode slot) |
| 18 | Fieldset | ✅ | `molecules/Fieldset` | |
| 19 | File | ✅ | `atoms/FileInput` | |
| 20 | File upload | ✅ | `molecules/FileUpload` | L2 molecule |
| 21 | Footer | ✅ | `organisms/Footer` | L3 organism — compound slots (Brand, Nav, Legal), 3 sizes, Schema.org WPFooter, i18n |
| 22 | Form | ✅ | `organisms/Form` | L3 organism — compound slots (Field, Actions), stacked/inline labels, i18n-free |
| 23 | Header | ✅ | `organisms/Header` | |
| 24 | Heading | ✅ | `atoms/Heading` | |
| 25 | Hero | ❌ | — | L4 template section |
| 26 | Icon | ⏭️ | — | Skipped — lucide-react used directly |
| 27 | Image | ✅ | `atoms/Image` | |
| 28 | Label | ✅ | `atoms/Label` | |
| 29 | Link | ✅ | `atoms/Link` | |
| 30 | List | ✅ | `atoms/List` | |
| 31 | Modal | ✅ | `organisms/Modal` | |
| 32 | Navigation | ✅ | `atoms/NavItem` + `organisms/Sidebar` + `molecules/Navbar` | NavItem + Sidebar + standalone Navbar molecule |
| 33 | Pagination | ✅ | `molecules/Pagination` | |
| 34 | Popover | ✅ | `molecules/Popover` | |
| 35 | Progress bar | ✅ | `atoms/ProgressBar` | |
| 36 | Progress indicator | ✅ | `atoms/ProgressIndicator` | L1 atom — circular ring, 4 variants, 5 sizes, determinate + indeterminate, center value label |
| 37 | Quote | ✅ | `atoms/Quote` | |
| 38 | Radio button | ✅ | `atoms/Radio` | |
| 39 | Rating | ✅ | `atoms/Rating` | |
| 40 | Rich text editor | ❌ | — | L3 organism |
| 41 | Search input | ✅ | `molecules/SearchBar` | |
| 42 | Segmented control | ✅ | `atoms/SegmentedControl` | |
| 43 | Select | ✅ | `atoms/Select` | |
| 44 | Separator | ✅ | `atoms/Divider` | |
| 45 | Skeleton | ✅ | `atoms/Skeleton` | |
| 46 | Skip link | ✅ | `atoms/SkipLink` | |
| 47 | Slider | ✅ | `atoms/Slider` | |
| 48 | Spinner | ✅ | `atoms/Spinner` | |
| 49 | Stack | ✅ | `atoms/Stack` | L1 atom / layout utility |
| 50 | Stepper | ✅ | `molecules/Stepper` | |
| 51 | Table | ✅ | `organisms/DataTable` | L3 organism — 3 variants, 3 sizes, sorting, selection, pagination |
| 52 | Tabs | ✅ | `organisms/Tabs` | L3 organism — 4 variants, 3 sizes, horizontal/vertical, WAI-ARIA composite |
| 53 | Text input | ✅ | `atoms/Input` | |
| 54 | Textarea | ✅ | `atoms/Textarea` | |
| 55 | Toast | ✅ | `molecules/Toast` | |
| 56 | Toggle | ✅ | `atoms/Toggle` + `atoms/Switch` | Both built; Toggle = on/off label, Switch = icon toggle |
| 57 | Tooltip | ✅ | `molecules/Tooltip` | |
| 58 | Tree view | ✅ | `atoms/TreeItem` + `molecules/TreeView` | |
| 59 | Video | ✅ | `atoms/Video` | L1 atom — aspect ratio container, multi-source, WebVTT tracks, Schema.org VideoObject |
| 60 | Visually hidden | ✅ | `atoms/VisuallyHidden` | |

---

## Geeklego-Only Components

> Built components not represented in the component gallery reference.

| Component | Level | Location | Notes |
|---|---|---|---|
| Item | L1 | `atoms/Item` | Generic list item / menu item |
| ThemeSwitcher | L1 | `atoms/ThemeSwitcher` | Light / dark / brand mode toggle |
| Chip | L1 | `atoms/Chip` | Filter / toggle / removable tag chip — 4 variants, 3 sizes, i18n |
| AreaChart | L3 | `organisms/AreaChart` | Data visualisation |
| BarChart | L3 | `organisms/BarChart` | Data visualisation |
| ColorSwatch | L1 | `atoms/ColorSwatch` | Clickable color swatch button — used by ColorPicker and palette builders |

---

## Build Priority Order

Next up based on CLAUDE.md priority list and gallery coverage:

### L1 Atoms (high-impact, fast to build)
- [x] Badge
- [x] Spinner
- [x] Progress bar
- [x] Slider
- [x] Skeleton
- [x] Skip link
- [x] Segmented control
- [x] Link
- [x] List
- [x] Heading
- [x] Rating
- [x] Image
- [x] Quote
- [x] File
- [x] Visually hidden

### L2 Molecules (build after L1 deps done)
- [x] Card
- [x] SearchBar (Search input)
- [x] AlertBanner (Alert)
- [x] Tooltip
- [x] Dropdown menu
- [x] Pagination
- [x] Toast
- [x] Popover
- [x] Combobox
- [x] Date input
- [x] Fieldset
- [x] Button group
- [x] Stepper
- [x] Empty state

### L3 Organisms (build after L2 deps done)
- [x] Header
- [x] Modal
- [x] Accordion
- [x] Tabs
- [x] DataTable (Table)
- [x] Footer
- [x] Form
- [x] Drawer
- [x] Color picker
- [x] File upload
- [ ] Rich text editor
- [x] Carousel
- [x] Datepicker

---

*Update this file each time a component is completed: change `❌` → `✅`, fill in the component path, and update the summary counts.*
*Last updated: 2026-04-04 — Added Carousel (L3 Organism, default/loop variants, arrows/dots/both/none navigation, autoPlay with pause/resume, slidesPerView 1–3, loading skeleton, i18n).*
