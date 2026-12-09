# UI and styling

> **Read when:** building or restyling UI, adding a component, touching colours, theming or animations.
> **Key files:** `src/styles/globals.css`, `src/styles/Global.ts`, `src/lib/utils.ts`, `src/components/common/*`, `src/components/ui/*`, `src/components/layout/*`

## Styling rules

- **Tailwind only.** No CSS modules or styled-components. `cn()` from `src/lib/utils.ts` (clsx + tailwind-merge) combines classes.
- Class strings reused across files live in `src/styles/Global.ts` (`fadeStripStyle`, `titleWrapperStyle`, `gridMirrorStyle`, `CHIP_ICON_SIZE`).
- Use the **theme tokens**, not raw colours: `bg-background`, `bg-background-raised`, `bg-background-subtle`, `bg-card`, `text-foreground`, `text-muted-foreground`, `bg-primary`, `bg-secondary`, `bg-accent`, `text-destructive`, `text-success`, `text-warning`, `text-special`, `border-border`, and so on. They are defined as CSS variables in `globals.css` (`:root` for light, `.dark` for dark) and mapped in `@theme inline`.
- **Dark mode:** `_app.tsx` puts `light` or `dark` on `<body>` (saved in localStorage under `theme`, defaulting to the system setting). The variant is `@custom-variant dark (&:is(.dark *))`, so `dark:` utilities work. Check both themes.
- **Custom animations** are defined in `@theme` in `globals.css`: `animate-page-slide-in-left/right`, `animate-realm-logo-in`, `animate-banner-in`, `animate-warning-fade-in`, `animate-quick-fade-in`, `animate-scale-pulse`, `animate-wiggle`, `animate-slow-spin`, accordion up/down. Add new keyframes there.
- **Mobile:** layouts switch at the `sm:` breakpoint. The wizard puts its nav buttons in a fixed bottom bar and shows only the active tab name below `sm`.

## Components

Use these before writing new markup.

| Component                                | Use                                                                                                    |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `common/Button/Button.tsx`               | CVA variants `primary`, `secondary`, `outline` (default), `ghost`, `destructive`, `link`; sizes `default`, `sm`, `lg`, `icon`; `spinner` prop. **The pattern for new variant components** |
| `common/Chip/Chip.tsx`                   | Selectable option chips (`selected`, `inactive`, `inactiveReason` tooltip, `skillstyle`). `ChipSkillWrapper` is the cost circle |
| `common/Modal/Modal.tsx`                 | Dialog with `title`, `subtitle`, `body`, `actions[]`, `size`. Built on `ui/dialog`. `LoginModal`, `ApprovalModal` build on it |
| `common/Accordion/*`                     | Tabbed accordion used on the Skills and Options pages (`items: {label, content, link}`), `AccordionSection` |
| `common/Input/Input.tsx`                 | `Input`, `TextArea` (titled, `TEXT_AREA_LIMIT` = 4000 characters). Wraps `ui/input` and `ui/textarea`  |
| `common/Warning.tsx`                     | Inline error or warning box (`variant`)                                                                |
| `common/WikiLink/WikiLink.tsx`           | Icon link to `https://wiki.concordlarp.com/index.php/` + `path`. Used throughout to point players at rules |
| `common/Banner/Banner.tsx`               | Console-driven alert banner (see [console-managed-content.md](firebase/console-managed-content.md))   |
| `common/ApprovalReport`, `Button/ApprovalButton` | The player's review status                                                                    |
| `common/LoadingSpinner.tsx`              | Spinner                                                                                                |
| `creator/Creator.tsx`                    | Tabbed wizard shell (hero and groups)                                                                  |
| `creator/ContentPane`, `creator/SectionDivider` | Panels and section headings inside wizard tabs                                                  |
| `layout/ContentWrapper.tsx`              | Page width: `narrow` (600px), `medium` (740px), `wide` (1200px)                                        |
| `layout/Header.tsx`                      | Nav (`ui/navigation-menu`), theme toggle, login, role-gated links, a DevMode label when `NEXT_PUBLIC_DEBUG_TEXT=DevMode` |
| `layout/PageMeta.tsx`                    | `<title>`, description, canonical, Open Graph and robots tags. Add new routes to its `pathDetails` map. Routes are `noindex` unless marked `index: true`. Add indexed routes to `public/sitemap.xml` |

`src/components/ui/` holds Radix-generated shadcn files (`dialog`, `input`, `textarea`, `navigation-menu`), lightly edited. Wrap them in `common/` rather than using them directly in pages. `components.json` is set up for the shadcn CLI.

The herb garden has its own components and styling in `src/herb-garden/`.
