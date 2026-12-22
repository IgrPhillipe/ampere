# Front-end Design System

Visual reference and usage rules for the AMPERE interface. It keeps each screen from
recreating colors, spacing and components in a different way.

## Sources of Decision

Order of precedence:

1. The [Hi-Fi Prototype](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI)
   defines the style and structure: typography, colors, rule lines, spacing and the
   page "Documentação: Hierarquia visual" (documentation: visual hierarchy), which explains each rule. The front end
   adjusts to Figma, not the other way around.
2. The user story's issue defines behavior, states and mandatory content.
3. The back-end contract defines which data can be shown.

Screens without a prototype follow the same system, starting from the closest pattern.
The most recent comparison is in
[`../produto/auditoria-figma.md`](../produto/auditoria-figma.md).

### Metaphor and Rules

The interface is a technical document on a full-width white page. The
hierarchy comes from typography, weight, tone and space, not from color. Figma's beige desk with
the floating sheet is not adopted: the screens take the full width.

- Text in Geist; every measurement (values, units, protocols, indices,
  normative references and dates) in Geist Mono.
- Regular for language, Medium for labels and titles, SemiBold only for
  numbers.
- Three tones: `text-foreground`, `text-muted-foreground` and
  `text-faint-foreground`.
- A single green conclusion field per screen (`ConclusionField`).
- Status in mono small caps, without color (`Badge`). The 2 px bar in the margin
  (`AttentionIndicator`) marks only the rows that call for action. There is no red.
- Section title with `SectionHeading`: 19 Medium on a 1.5 px rule.
- Square corners and no shadow.

## Main Files

| File | Responsibility |
| :--- | :--- |
| `app/front/src/styles/tokens.css` | primitive and semantic colors, typography, spacing, radii, shadows and Tailwind integration |
| `app/front/src/styles/index.css` | global imports and base styles of HTML elements |
| `app/front/src/components/ui/` | shared primitives that consume the semantic tokens |
| `app/front/src/components/layout/` | header, navigation, shell, footer and page header |
| `app/front/public/neoenergia-logo.svg` | official color logo used by the header |

## Typography

Fonts: `Geist Variable` and `Geist Mono Variable`, from the
`@fontsource-variable/geist` and `@fontsource-variable/geist-mono` packages.

| Step | Class | Use |
| :--- | :--- | :--- |
| 60 mono Medium | `text-6xl font-mono` | conclusion field number |
| 40 Medium | `text-3xl` | screen title |
| 19 Medium | `text-lg` | section title |
| 15.5 Medium | `text-base` | item and name in a list |
| 13.5 Regular | `text-sm` | body |
| 10.5 mono small caps | `text-2xs font-mono uppercase tracking-[0.11em]` | eyebrow, table header, status and metadata |

### Titles and Separators

Titles use Title Case: each word starts with a capital, except articles,
prepositions and short conjunctions (a, o, e, de, da, do, em, para). It applies to
page and section titles, navigation items, stepper steps, drawer titles,
the tab's `pageTitle` and the text of all buttons. Examples: "Novo
Projeto" (new project), "Parâmetros Técnicos" (technical parameters), "Tabelas Normativas" (normative tables), "Salvar Grupo" (save group), "Aprovar e
Publicar" (approve and publish).

Badges and status labels also use Title Case ("Aguardando Revisão" (awaiting review), "Em
Análise" (under review), "Falta Dado" (missing data)). Field labels, messages, empty states and titles
in question form stay in sentence case ("Aprovar e publicar a
tabela?" (approve and publish the table?)).

Interface text uses neither dashes nor middle dots, either as a separator or
as an empty value. Separate with a comma, a colon, "e" (and) or parentheses, and replace the
empty value with meaningful text ("Não informado" (not provided), "Sem cálculo" (no calculation), "Pendente" (pending)).
Ranges are written with "a" (to) ("1 a 6 de 6 projetos" (1 to 6 of 6 projects)).

Dates use `DD/MM/YYYY` ("09/10/2026"), always through `formatDate` and `formatDateTime`
from `@features/shared`, never with a loose dayjs `format`.

## Colors

| Role | Value | Tailwind |
| :--- | :--- | :--- |
| Background | `#FFFFFF` | `bg-background` |
| Ink | `#1E1A13` | `text-foreground` |
| Medium text | `#60594B` | `text-muted-foreground` |
| Faint text | `#857C6B` | `text-faint-foreground` |
| Conclusion field | `#00702E` | `bg-primary` |
| Official result highlight | `#F0F2EC` | `bg-accent` |
| Light beige | `#F3EFE7` | `bg-muted` |
| Rule lines | `#DED7C9`, `#D4CBBA`, `#EAE4D9` | `border-border`, `border-border-strong`, `border-border-soft` |
| Attention | `#FF9C1A` | `bg-attention`, only in the margin bar or on a dot |
| Destructive action | `#9A5200` | `text-destructive`, only in text links |

The brand colors are accents and never fill a surface, except the conclusion
field. Green does not appear in text, icons or borders on the paper.

## Spacing, Shape and Motion

Figma's steps are 6, 12, 20 and 38 px (`1.5`, `3`, `5` and `9.5` in
Tailwind). Content sits 40 px from the window edges.

All radii are zero and there is no shadow, except the discreet shadow of
floating layers (`--ds-shadow-md`).

Transitions are short and functional. Content that needs to appear
immediately is not animated.

## Shared Components

The primitives are in `src/components/ui`. They keep the shadcn API, ported
to Base UI and adjusted to the design system.

### Buttons

- `default`: the screen's single primary action, filled in `#00702E`.
- `secondary`: filled in ink, used on the selected item of segmented controls.
- `outline`: secondary action with an ink outline.
- `ghost`: discreet action in bars and menus.
- `destructive`: prominent dangerous operation, in dark orange.
- `destructive-ghost`: delete or remove. Text link in dark orange.
- `link`: textual action in ink.
- `neutral`: outlined control, used in pagination and navigation.

Do not create a button with local color, height or radius classes. Choose `variant` and
`size`; use `className` only for positioning or width.

Disabled is hollow in all variants: transparent background, `border-border-strong`
outline and `--disabled-foreground` text. The consuming component
defines when the control is disabled.

```tsx
<Button>Novo Projeto</Button>
<Button variant="outline">Cancelar</Button>
```

### Badges

A badge is only for status: mono text in small caps, no background and no color. Tone
and weight tell the state; the 2 px bar in the margin marks the row that calls for
action.

| Variant | Appearance | Examples |
| :--- | :--- | :--- |
| `destructive`, `warning` | ink, Medium | "Reprovado" (rejected), "Atrasado" (overdue), "Aguardando Envio" (awaiting submission), "Vence Hoje" (due today) |
| `default`, `info`, `success`, `outline`, `secondary` | ink | "Em Análise", "Aprovado" (approved), "Publicada" (published) |
| `neutral` | faint tone | "Rascunho" (draft), "No Prazo" (on time), "Substituída" (superseded) |
| `tag` | 1 px outline | "Reanálise" (re-review) |

Counts (pending items, alerts, consumer units) do not become badges: they are mono numbers in their
own column, and zero is left blank.

```tsx
<Badge variant="neutral">Rascunho</Badge>
<Badge variant="destructive">Reprovado</Badge>
```

### Fields and Controls

`Input`, `Textarea`, `Select`, `Checkbox` and `Switch` share height,
outline, focus and disabled state. In forms, use the wrappers from
`@components/form`, which connect label, description and accessible error.

`Input`, `Textarea` and `SelectTrigger` have two variants:

- `underline`: a boxless field, with only the baseline and the label as a
  superscript. It is the default across the whole system: registration, login, groups,
  findings, written opinion and normative tables.
- `default`: a boxed field, with outline and shadow. It is not used today; a field
  in a rounded box clashes with the others.

The variant is passed to the wrapper, not to the primitive. `ControlledInput`,
`ControlledSelect`, `ControlledTextarea` and `ControlledCombobox` accept
`variant` and apply the same choice to the label and the control, which keeps the
two from ending up with different variants.

A required field uses `required`, never an asterisk typed into the label text.
The visual marker is `aria-hidden`, and the screen reader announces "obrigatório" (required)
instead of "asterisco" (asterisk). `required` also reaches the control: a native attribute on
`input`, `aria-required` on the select trigger, which is a `button` and does not accept the
native attribute.

```tsx
<ControlledInput control={form.control} name="name" label="Nome" required />
```

In `underline`, focus and error stay on the line itself, never on a ring: a `ring` around
a frameless field draws a rounded box that does not exist in the
design. The line is always `border-b-2`, so that the color change on focus does not
shift the layout, and it uses the same `ring` token this section defines for focus.

Do not recreate this look with local classes on a feature page. An
earlier implementation passed descendant selectors (`[&_input]:…`) as the
`className` of the `input` itself: the selector became `input input` and matched
nothing. Only the selects, wrapped in a `div`, received the style, and the two halves
of the same form rendered differently.

### Data and States

- `DataTable` standardizes header, rows, loading and empty result.
- `SkeletonTable` represents loading without shifting the structure.
- `EmptyState` accepts icon, title, description and action.
- `ConfirmDialog` asks for confirmation before an action; `destructive` makes the button red, and the dialog does not close while the request runs.
- `Tabs` uses a green bottom indicator, not a collection of loose buttons.
- `Card` groups related content; it does not wrap an entire section just to
  create spacing.

### Attention Tooltips

The attention icon (`AttentionIndicator`) marks the row that calls for action and always
explains why in a tooltip. The color comes from severity: `critical` (red)
for what blocks the flow, such as a rejected project or a missed deadline, and `warning`
(orange) for what can still wait, such as a pending submission, a deadline due
today or a pre-validation alert. The tooltip uses the `tooltip` token (translucent
gray, white text) and the text follows a single format, `TooltipMessage`:

| Part | Content | Example |
| :--- | :--- | :--- |
| `title` | the problem, in a few words and with the number when there is one; does not say who caused it | "Prazo vencido há 10 dias" (deadline missed 10 days ago) |
| `details` | the facts that support the problem, one per line, with no final period | "Venceu em 29/09/2026" (was due on 29/09/2026), "2 alertas na pré-validação do cálculo" (2 alerts in the calculation pre-validation) |
| `action` | what the person should do, in one sentence | "Priorize esta análise." (prioritize this review) |

In the action column, the filled button is only for what the person needs to do now
(fix, submit, continue, review a critical deadline); a lookup or an action that
can wait is an underlined text link. The difference is one of format, not of
color: severity is already in the badge and the icon.

The most serious problem comes in the title; the others go into `details`. The screen
reader receives the same parts in a single sentence (`tooltipMessageText`). Each
screen's messages are kept together in one function (`getProjectAttention`,
`getQueueItemAttention`), never scattered across components.

### Demand Calculation Series

The demand components use the chart tokens, in the color order of prototype
H4. The same color marks the step's row and the segment of the "Composição das
cargas" (load composition) bar, through the projects feature's `demandSeriesClassNames` map:

| Demand component | Token | Color |
| :--- | :--- | :--- |
| `Drf` residential | `chart-1` | green |
| `Ds` common areas | `chart-3` | blue |
| `Dve` charging | `chart-4` | orange |
| `Dc` commercial | `chart-2` | dark green |

The H4 typographic roles (Geist) are translated to those of H3: mono
uppercase tag, `text-lg font-semibold` section title on a dark rule,
`font-mono text-xs` formula and `font-mono text-6xl` result figure.

## Header and Navigation

The main menu is **horizontal** from large screens up. On smaller screens,
the menu button opens the same list vertically in a side panel. There are not
two distinct navigation configurations.

The items are in:

```text
app/front/src/components/layout/nav-items.ts
```

`APP_NAV_ITEMS` is the single source for the header and the mobile panel. An area without
a route may appear with `disabled: true` and only becomes interactive in the same commit
that creates the route. A restricted-area item takes `roles`: "Tabelas Normativas" is
`roles: ["admin"]` and is hidden from the designer, instead of appearing
disabled.

```ts
{ to: "/", label: "Meus projetos", exact: true }
{ label: "Novo Projeto", disabled: true }
```

The header contains:

- a white background with a bottom rule;
- the official logo and the name “AMPERE” in small caps;
- a centered menu, with the active route in ink and Medium;
- future options visible but disabled;
- the user's name and role in mono small caps, with the logout menu;
- mobile adaptation without changing the order of the options.

## Logo Use

The `public/neoenergia-logo.svg` file comes from the header of Neoenergia's
official site. The application serves a local copy so as not to depend on a connection to
the institutional domain at runtime.

Rules:

- do not redraw, recolor, distort or crop the brand;
- preserve the aspect ratio with `width: auto`;
- keep clear space around the image;
- use `AppBrand` instead of repeating the image tag;
- replace the file only with official material provided or published
  by Neoenergia.

## Theme and Accessibility

This version of the design system defines only the **light theme**. The `.dark` class
is still recognized by the infrastructure, but there is no second palette. Do not
add isolated fixes with `dark:`. A future dark theme defines all the
tokens and is validated as its own delivery.

Requirements for new components:

- full keyboard navigation;
- visible focus using `ring-ring`;
- accessible name for icon-only buttons;
- `disabled` and `aria-invalid` states perceptible without relying on color alone;
- main text with adequate contrast on the surface;
- respect for the page's heading hierarchy.

## Checklist for New Screens

- [ ] Uses `PageLayout` under `AppShell`, with eyebrow and title 40.
- [ ] Follows the Figma frame or the pattern closest to it.
- [ ] Has at most one conclusion field and one primary action.
- [ ] Uses semantic tokens, with no hexadecimal in the component.
- [ ] Reuses components from `components/ui` and shared ones.
- [ ] Keeps interface text in Portuguese.
- [ ] Titles in Title Case, with no dash or middle dot in the text.
- [ ] Has loading, error and empty states where applicable.
- [ ] Works with the keyboard and has visible focus.
- [ ] Was checked at mobile and desktop widths.
- [ ] Passes `pnpm validate` and `pnpm build`.

## Scope of This Delivery

The design system provides foundations and components. The functional implementation of the
"Meus projetos" (my projects) screen (filters, search, pagination and API integration)
belongs to the screen's specific branch.
