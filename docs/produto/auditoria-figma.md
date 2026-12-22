# Audit of the Front End Against Figma

Comparison of the front end with the [Hi-Fi Prototype](https://www.figma.com/design/tbMeH3sx9YwDVb6oz7bCBG/Prot%C3%B3tipo-HI-FI), made on 2026-11-08 against `main` (`2fbcc02d`).

**Living document:** when a discrepancy changes, the row then describes the current state, with the date of the revision.

**Decided exception:** the beige desk with the floating sheet is not adopted. Screens remain on a full-width white page.

**Rule:** Figma is the source of the style. The front end adjusts to it, and Figma does not change. Screens without a prototype follow the same system, starting from the closest pattern.

**Method:** 22 frames exported from Figma and 26 system screens captured at 1440 px, with the `DemoScenarios` seed and the designer, analyst and admin profiles. The style rules come from the "Documentação: Hierarquia visual" (Documentation: Visual hierarchy) page and from the file's variables.

**Severity:** High changes how the screen reads (base, hierarchy, state by color). Medium is a shared component off the pattern. Low is a one-off size or spacing issue.

---

## 1. Base

No Figma token exists in the code. Fixing the base resolves most of the discrepancies at once.

| Foundation | Figma | Front end | File |
| :--- | :--- | :--- | :--- |
| Font | Geist (text) and Geist Mono (every measurement) | IBM Plex Sans and IBM Plex Mono | `styles/index.css`, `styles/tokens.css` |
| Scale | Mono 60 (result), 40 (screen title), 19 (section), 15.5 (item), 13.5 (body), 13 (link), 12 (micro), mono 10.5 with 1.2 letter spacing (label) | 12 to 30 px, screen title at 30 | `tokens.css` (`--ds-text-*`) |
| Weight | Medium on titles and labels, SemiBold only on numbers | SemiBold on titles, names and buttons | `components/ui/button.tsx`, pages |
| Ink | `#1E1A13` | `#002015` (near-black green) | `tokens.css` (`--neo-ink`) |
| Text tones | Medium `#60594B` and faint `#857C6B` | `#615D5A`; there is no faint tone | `tokens.css` |
| Desk | `#E7E5E0`, with the content on a white sheet | White background, no sheet | `tokens.css`, `AppLayout`, `PageLayout` |
| Borders | `#DED7C9`, `#D4CBBA`, `#EAE4D9` | `#D8CFC7` and `#B0A9A3` | `tokens.css` |
| Conclusion field | `#00702E` | `#007F33`, with active tile `#00402A` | `tokens.css`, `FilterTiles` |
| Error color | Does not exist. Attention is `#FF9C1A` | `#C00000` on badge, button, field, toast and alert | `tokens.css`, `badge.tsx`, `button.tsx`, `field.tsx`, `Providers.tsx` |
| Spacing | 6, 12, 20 and 38 px | 4, 8, 16, 24 and 48 px | `tokens.css` (`--ds-space-*`) |
| Rules | Section 1.5 px in ink, group and row 1 px | 1 px and 2 px mixed, table header 2 px green | `components/ui/table.tsx`, section titles |
| Shape | Square corners, no shadow | `rounded-xs` to `rounded-full`, shadow on the button | `card.tsx`, `badge.tsx`, `button.tsx` |

[`design-system-front.md`](../tecnico/design-system-front.md) puts the Neoenergia website above the prototype in precedence. The order becomes Figma first.

## 2. Recurring Patterns

| # | Discrepancy | Figma | Front end | Severity | Where to fix |
| :-: | :--- | :--- | :--- | :-: | :--- |
| 1 | Desk and sheet | Top bar over the desk, content on the white sheet inset 32 px | All white edge to edge, header with a bottom rule | High | `AppLayout`, `PageLayout`, `Header` |
| 2 | State | Mono text in small caps, no color | Colored pill (green, red, blue, yellow) | High | `badge.tsx`, `ProjectStatusBadge`, `DeadlineStatusBadge`, `UserRoleBadge`, `UserStatusBadge`, `NormativeTableStatusBadge` |
| 3 | Row that requires action | 2 px bar in the left margin | Red or yellow circular icon, or a 4 px red bar | High | `AttentionIndicator`, `ActionRequiredList`, `DataTable` |
| 4 | Red | Does not exist | Delete, remove attachment, rejection written opinion, field error, `richColors` toasts | High | `button.tsx` (`destructive*`), `field.tsx`, `ReviewOpinion`, `SubmissionChecklistPanel`, `Providers.tsx` |
| 5 | Conclusion field | One per screen, `#00702E`, inside the sheet | Edge-to-edge band, active tile in a second green, absent from the memorial and the correction, flush against the edges in "Dados" (Data). In the review, the automatic triage is the conclusion field of "Visão Geral" (Overview), at the top of the findings column (2026-11-28) | High | Shared component for `FilterTiles`, `DashboardIndicators`, `ValidationPanel`, `TraceabilityPanel`, `ReworkPanel`, `SubmissionChecklistPanel`, `ProjectDataPage` |
| 6 | Page header | Small-caps eyebrow, 40 Medium title, description in a column on the right | No eyebrow, 30 SemiBold title, description below | Medium | `PageLayout` |
| 7 | Section title | 19 Medium with a 1.5 px ink rule | 20 SemiBold with a 1 or 2 px rule | Medium | New `SectionHeading` |
| 8 | Table header | Mono 10.5 in small caps, faint tone, 1.5 px ink rule | Sans 12 SemiBold, 2 px green rule, sort icons | Medium | `components/ui/table.tsx`, `DataTable` |
| 9 | Row action | Text link in ink "Ação →" (Action →), the same on every row | Solid green button on urgent rows and link on the rest | Medium | `RowAction`, `InlineActionButton` |
| 10 | Green on text and border | Never on the paper | Active navigation item, links, `outline` button, "Baixar" (Download), "+ Adicionar Grupo" (+ Add Group) | Medium | `HeaderNav`, `button.tsx` (`outline`, `link`) |
| 11 | Form field | Mono label in small caps, 1 px beige rule, error in orange | Sans label in uppercase, 2 px gray rule, red error | Medium | `field.tsx`, `input.tsx`, `select.tsx` |
| 12 | Disabled button | Hollow in light gray | Filled gray | Medium | `button.tsx` (`disabled:`) |
| 13 | Filters | Chips with counts on the search row | Clickable green tiles and dropdowns on a second row | Medium | `ListToolbar`, `FilterTiles`, `FilterMenu` |
| 14 | Accent filling a surface | Never | Orange pills and backgrounds in summary, tabs and alerts | Medium | `attention-severity.ts`, `ProjectSummary`, `ProjectSectionNav` |
| 15 | Measurements in sans | Every measurement in mono | Fill-in counters, standard revision, last access | Low | `ProjectDataPage`, `LastAccessCell` |
| 16 | Empty state | Text on the sheet, no color | Rounded dashed card with an icon in a green circle | Medium | `EmptyState` |

## 3. By Screen

### Designer

| Screen | Main discrepancies beyond the patterns | Severity |
| :--- | :--- | :-: |
| H1 "Meus Projetos" (My Projects) | Header with AMPERE logo, avatar and no bell; extra "Protocolo" (Protocol) and "Pendências" (Pending items) columns, "Situação" (Status) before UCs (consumer units) | Medium |
| H1b "Detalhes" (Details) | 9-cell grid with borders instead of the label and value list; red "Excluir Projeto" (Delete Project); no conclusion field | High |
| H11 "Painel" (Dashboard) | Edge-to-edge indicator band; "Exige Ação" (Requires Action) with red bar and text; "Atrasado" (Overdue) in a red pill | High |
| H15 "Criar Conta e Entrar" (Create Account and Sign In) | Centered rounded card with shadow, no brand bar or sheet; full-width button; green link | High |
| H16 "Meu Perfil" (My Profile) | No rule between header and body; "Alterar Senha" (Change Password) as a green outlined button; no actions footer with a rule | Medium |

### Project Flow

| Screen | Main discrepancies beyond the patterns | Severity |
| :--- | :--- | :-: |
| Project header | Resolved on 2026-11-28: band of 2 to 5 cells by role and status, with the rest in "Ver Detalhes" (View Details); the breadcrumb names the step ("Etapa 0X: nome", Step 0X: name) above the name; header actions are text links and the primary one is in the footer | Low |
| Step band | 7 tabs without an index, with icons and an orange pill; Figma has 5 steps with a mono index and a 2 px rule | High |
| H2 "Dados" (Data) | `/projetos/novo` without the step band or summary sheet; standard field flush against the edges; counters in sans | High |
| H3 "Unidades" (Units) | "Calcular Demanda" (Calculate Demand) enabled in a green outline; the "Fator" (Factor) column shows "AUTO" | Medium |
| H4 "Cálculo" (Calculation) | Automatic check becomes a whole section above the breakdown; outdated notice with a 4 px orange border; official number highlighted in light green, not `#F0F2EC` | High |
| H5 "Memorial" | No conclusion field (check 06/06); primary "Ir para Documentos" (Go to Documents) instead of "Enviar para análise" (Submit for review) | High |
| "Documentos" (Documents) | Remove attachment in red; "Baixar" in green; labels wrap for lack of width | Medium |
| H9 "Correção" (Correction) | Correction in "Visão Geral", not in the step; no conclusion field with the blocking findings; written opinion in a red box; summary of changes on the side with a red alert | High |
| Step footer | Back as a green button with text; Figma uses a 40 px square with only the arrow | Medium |

### Analyst and Admin

| Screen | Main discrepancies beyond the patterns | Severity |
| :--- | :--- | :-: |
| H6 "Fila" (Queue) | 11 columns: the table overflows the sheet at 1440 px and cuts off "Analisar" (Review); 6 clickable tiles instead of 4 indicators; deadline in a colored pill | High |
| H7 "Análise" (Review) | Opens in "Visão Geral", not in the "Memória de Cálculo" (Calculation Record), with the submission checks; the automatic triage is its conclusion field, at the top of the findings column (2026-11-28) | Low |
| H8 "Histórico" (History) | The analyst sees three columns and the timeline is squeezed; green sort button | High |
| H17 "Usuários" (Users) | Role and status in colored pills; actions in a ⋮ menu instead of visible links; temporary password in a dialog, not in a band | High |
| "Tabelas Normativas" (Normative Tables) | Status in pills; "Revisar" (Review) as a green button; filters in dropdowns | High |

## 4. Figma Screens Without Implementation

| Frame | State |
| :--- | :--- |
| H5b "Envio Concluído" (Submission Complete) | No screen and no sprint. Submission returns to `/projetos/$id` |
| H10 "Reenvio Concluído" (Resubmission Complete) | No screen and no sprint. Resubmission returns to "Visão Geral" |
| H12 "Indicadores" (Indicators) and H13 "Meus Pareceres" (My Written Opinions) | #138, Sprint 9 |
| H14 "Comparativo de Versões" (Version Comparison) | #126, Sprint 8 |
| "Notificações" (Notifications; designer and analyst) | #129, Sprint 8 |

The Administrator Dashboard (US24) is not in the Hi-Fi and follows the H11 dashboard.

## 5. Patterns for the Screens in Development

### H12 "Indicadores" (#138)

- Segmented period selector, with the selected one filled in ink.
- Conclusion field across the full width of the sheet, with eyebrow, 4 mono numbers and half-height vertical rules. It is not clickable.
- Body in two columns separated by a 1 px vertical rule.
- Ranking with a thin `#00702E` bar on a beige track, square corners, mono count on the right.
- Weekly chart with grouped blue and green bars, no axis or grid, small-caps legend.

### H13 "Meus Pareceres" (#138)

- Search, chips with counts and dropdowns on a single row, with a rule below.
- No conclusion field.
- Decision in small caps, no color. Protocol, UCs, demand, version and date in mono.
- No bar in the margin and no action column: the row opens the review in read-only mode.

### H14 "Comparativo de Versões" (#126)

- Summary sheet at the top with protocol, designer, "v02 → v03" and demand.
- The entire right column is the conclusion field: "O que mudou" (What changed) with the total in mono 60 and the numbered items.
- Calculation record table with v02, v03 and Δ columns in mono. Changed rows with a light beige background and a 2 px orange bar.
- "Verificar autenticidade pelo código" (Verify authenticity by code) as a small-caps link.

### "Notificações" (#129)

- Panel about 380 px wide, 1 px border, square corners.
- Unread: text in ink and a 2 px ink bar in the margin. Read: medium tone, no bar.
- Time in faint small-caps mono. No icons, colored dots or colored counter on the bell.

## 6. What the Front End Has Extra

"Protocolo" and "Pendências" columns, filters by state (UF), municipality and date, ⋮ menu, breadcrumb, "Visão Geral", "Documentos" and "Histórico" tabs, and the "O que Acontece Agora" (What Happens Now) panel. The functions stay and now follow the Figma style.
