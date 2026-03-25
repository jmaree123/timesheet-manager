# Timesheet Manager -- Design Brief

> **Design authority document.** All UI agents building components must follow this brief.
> Based on UX patterns from Odoo Timesheets, Clockify, Harvest, Replicon, and SAP SuccessFactors.

---

## Brand: Boronia Colour System

| Token              | Hex       | Tailwind class          | Usage                                      |
|--------------------|-----------|-------------------------|--------------------------------------------|
| Primary (navy)     | `#1E2A3A` | `bg-[#1E2A3A]`         | Sidebar, headers, primary buttons, text     |
| Accent (coral)     | `#F06B6B` | `bg-[#F06B6B]`         | CTAs, active states, highlights, badges     |
| Background         | `#FAFBFC` | `bg-[#FAFBFC]`         | Page background, card backgrounds           |
| Success (green)    | `#22C55E` | `bg-green-500`         | Approved, on-target, complete               |
| Warning (amber)    | `#F59E0B` | `bg-amber-500`         | Pending, approaching limit, needs attention |
| Danger (red)       | `#EF4444` | `bg-red-500`           | Rejected, overdue, over-budget              |
| Info/Submitted     | `#3B82F6` | `bg-blue-500`          | Submitted/awaiting approval, informational  |

### Extended palette (derived)

```
--navy-50:  #F0F2F5    (hover backgrounds, zebra stripes)
--navy-100: #D6DCE4    (borders, dividers)
--navy-200: #A8B5C4    (placeholder text, disabled states)
--navy-700: #1E2A3A    (primary text)
--navy-800: #141D28    (sidebar active)
--navy-900: #0D1219    (deep backgrounds)
--coral-50: #FEF0F0    (light coral tint for selected rows)
--coral-100:#FCD5D5    (coral hover)
```

---

## 1. Weekly Grid View

### 1.1 Layout Structure (inspired by Clockify/Harvest)

```
+--------------------------------------------------------------+
| Week of Mar 18 - Mar 24, 2026        [ < ] [ Today ] [ > ]  |
+--------------------------------------------------------------+
| Project / Task          | Mon | Tue | Wed | Thu | Fri | Total |
|-------------------------|-----|-----|-----|-----|-----|-------|
| [star] Acme > Design    | 3.0 | 4.0 | 2.5 |     |     |  9.5 |
| [star] Acme > Dev       | 2.0 | 2.0 | 3.0 | 4.0 | 4.0 | 15.0 |
| [    ] Internal > Admin | 1.0 |     | 0.5 |     |     |  1.5 |
|-------------------------|-----|-----|-----|-----|-----|-------|
| DAILY TOTAL             | 6.0 | 6.0 | 6.0 | 4.0 | 4.0 | 26.0 |
|                         |     |     |     |     |     |/40.0 |
+--------------------------------------------------------------+
| [+ Add row]                         [ Copy Last Week ] [Submit] |
+--------------------------------------------------------------+
```

### 1.2 Grid specifications

| Property                  | Value                                                        |
|---------------------------|--------------------------------------------------------------|
| Row height                | `h-12` (48px) -- enough for click targets on touch           |
| Project/Task column width | `min-w-[240px]` on desktop, full-width stacked on mobile     |
| Day column width          | `w-16` (64px) min, equal distribution with `flex-1`          |
| Total column              | `w-20` (80px), right-aligned, `font-semibold`                |
| Cell padding              | `px-2 py-2`                                                  |
| Font in cells             | `text-sm tabular-nums` (monospaced digits for alignment)     |
| Empty cell display        | Show `--` in `text-navy-200` (not blank -- avoids missed entries) |
| Grid lines                | `border-b border-navy-100` between rows; `border-r border-navy-100` between day columns |

### 1.3 Cell interaction

- **Click to edit:** Single click on any hour cell opens an inline `<input type="number">` with `step="0.25"` and `min="0"` `max="24"`.
- **Tab navigation:** Tab moves right through days, then down to next row (like a spreadsheet -- Clockify pattern).
- **Enter to confirm:** Enter saves and moves down. Escape cancels.
- **Keyboard shortcut:** Pressing a digit immediately starts editing (no double-click needed -- Harvest pattern).
- **Auto-save:** Debounced save on blur (300ms). No separate save button for individual cells.
- **Visual feedback on edit:** Cell gets `ring-2 ring-[#F06B6B]` focus ring and `bg-white` background.

### 1.4 Daily total row (bottom)

- **Position:** Sticky bottom of grid (`sticky bottom-0 bg-white z-10`).
- **Styling:** `font-bold text-navy-700 border-t-2 border-navy-700`.
- **Week total cell:** Shows `current / target` (e.g., `26.0 / 40.0`).

### 1.5 Colour coding for hour cells

| Condition                          | Cell style                                              |
|------------------------------------|---------------------------------------------------------|
| Empty / no hours                   | `text-navy-200` showing `--`                            |
| Hours entered (normal)             | `text-navy-700 bg-white`                                |
| Daily total = target (e.g., 8h)   | Daily total in `text-green-500`                         |
| Daily total < target               | Daily total in `text-amber-500`                         |
| Daily total > target (overtime)    | Daily total in `text-red-500` with `bg-red-50`          |
| Week total >= target               | Week total pill: `bg-green-500 text-white rounded-full px-2` |
| Week total < target                | Week total pill: `bg-amber-500 text-white rounded-full px-2` |
| Row submitted                      | Entire row gets `bg-blue-50 opacity-80` and cells become read-only |
| Row approved                       | Entire row gets `bg-green-50` with green left border `border-l-4 border-green-500` |
| Row rejected                       | Entire row gets `bg-red-50` with red left border `border-l-4 border-red-500` |

### 1.6 Row-level status indicator (left edge)

Use a 4px left border on each row to show status at a glance (Replicon pattern):

```css
.row-draft     { border-left: 4px solid #D6DCE4; } /* navy-100 */
.row-submitted { border-left: 4px solid #3B82F6; } /* blue */
.row-approved  { border-left: 4px solid #22C55E; } /* green */
.row-rejected  { border-left: 4px solid #EF4444; } /* red */
```

---

## 2. Friction Reduction UX Patterns

### 2.1 Favourites / Pinned projects (Clockify + Harvest)

- Star icon (`lucide:star`) at left edge of each project row.
- Starred projects appear at top of grid, separated by a subtle `border-b-2 border-dashed border-navy-100` divider.
- Starred projects persist across weeks and pre-populate empty timesheets.
- Star toggle: `text-navy-200` when off, `text-amber-500 fill-amber-500` when on.

### 2.2 Copy Last Week (Clockify)

- Button placement: Bottom-left of grid, secondary style (`border border-navy-200 text-navy-700 hover:bg-navy-50`).
- Behaviour: Copies all project rows and hour values from previous week into current week as draft.
- Confirmation: Inline toast -- "Copied 4 rows from last week" with undo link (5s timeout).
- Only available when current week is empty or all entries are draft.

### 2.3 Suggested entries (Odoo pattern)

- When adding a row, show a dropdown with:
  1. **Recent projects** (last 2 weeks) -- grouped under "Recent" header.
  2. **Assigned projects** -- grouped under "Your Projects" header.
  3. **Search** -- type-ahead filter at top of dropdown.
- Dropdown styling: `shadow-lg rounded-lg border border-navy-100 bg-white max-h-64 overflow-y-auto`.
- Each option shows: `Project Name > Task Name` with project colour dot.

### 2.4 Templates (Replicon pattern)

- "Save as Template" button in grid toolbar (icon: `lucide:bookmark`).
- Templates save project/task rows (not hours).
- "Apply Template" dropdown lists saved templates by name.
- Org-level templates (set by admin) appear under "Company Templates" section.

### 2.5 Quick-fill actions

- **Fill week**: Right-click (or `...` menu) on a row shows "Fill 8h Mon-Fri" option.
- **Copy down**: Click daily total, option to "Copy to remaining days" for that row.
- **Bulk edit**: Select multiple cells (shift+click range), type value, applies to all selected.

### 2.6 Timer mode (Clockify pattern)

- Optional timer toggle in top-right of grid: switches between manual entry and running timer.
- Timer shows: `[project dropdown] [play/stop button] 02:34:12`.
- On stop, timer duration auto-fills into the current day's cell for that project.
- Timer persists across page navigation (stored in localStorage).

---

## 3. Manager Dashboard Layout

### 3.1 Page structure

```
+------------------------------------------------------------------+
| Team Timesheets                         Week: Mar 18-24 [< >]   |
+------------------------------------------------------------------+
| STATUS SUMMARY CARDS (4-up)                                       |
| [Submitted: 12] [Pending: 5] [Approved: 8] [Missing: 3]         |
+------------------------------------------------------------------+
| TEAM TABLE                                                        |
| Name       | Mon | Tue | Wed | Thu | Fri | Total | Status | Act  |
| A. Smith   | 8   | 8   | 8   | 6   | --  | 30/40 | [sub]  | [v][x]|
| B. Jones   | 8   | 8   | 8   | 8   | 8   | 40/40 | [sub]  | [v][x]|
| C. Lee     | --  | --  | --  | --  | --  |  0/40 | [miss] | [nudge]|
+------------------------------------------------------------------+
| UTILISATION BAR CHART (by team member, target line at 80%)       |
+------------------------------------------------------------------+
```

### 3.2 Summary cards

Four cards in a `grid grid-cols-2 lg:grid-cols-4 gap-4` layout:

| Card        | Icon             | Colour         | Content                    |
|-------------|------------------|----------------|----------------------------|
| Submitted   | `lucide:send`    | Blue `#3B82F6` | Count + "Awaiting review"  |
| Pending     | `lucide:clock`   | Amber `#F59E0B`| Count + "Not yet submitted"|
| Approved    | `lucide:check`   | Green `#22C55E`| Count + "This week"        |
| Missing     | `lucide:alert-triangle` | Red `#EF4444` | Count + "No entries"  |

Card styling: `bg-white rounded-xl shadow-sm border border-navy-100 p-4`. Left colour accent bar (4px) matching the status colour.

### 3.3 Team table

- Same `tabular-nums` styling as employee grid.
- **Status column** shows a pill/badge:
  - Draft: `bg-navy-100 text-navy-700` -- "Draft"
  - Submitted: `bg-blue-100 text-blue-700` -- "Submitted"
  - Approved: `bg-green-100 text-green-700` -- "Approved"
  - Rejected: `bg-red-100 text-red-700` -- "Rejected"
  - Missing: `bg-red-50 text-red-500 border border-red-200` -- "Missing"
- **Actions column:**
  - Approve: `lucide:check` in green circle.
  - Reject: `lucide:x` in red circle.
  - Nudge: `lucide:bell` sends reminder notification.
- **Bulk actions:** Checkbox column + "Approve Selected" / "Reject Selected" toolbar.

### 3.4 Approval workflow states

```
Draft --> Submitted --> Approved
                  \--> Rejected --> (re-edit) --> Submitted
```

- Submitted entries become read-only for the employee.
- Rejected entries unlock for editing with a required comment from manager.
- Approved entries lock permanently (admin override only).

### 3.5 Utilisation bar chart

- **Chart type:** Horizontal bar chart (one bar per team member).
- **Target line:** Vertical dashed line at 80% utilisation (configurable).
- **Bar colour:** Green if >= 80%, amber if 60-79%, red if < 60%.
- **Label:** Team member name on y-axis, percentage on bar end.
- **Library recommendation:** Recharts `<BarChart layout="vertical">`.

---

## 4. Executive / Finance Dashboard

### 4.1 Page structure

```
+------------------------------------------------------------------+
| Dashboard                                       Period: Mar 2026  |
+------------------------------------------------------------------+
| KPI ROW (4 cards)                                                 |
| [Compliance 87%] [Utilisation 76%] [Overtime $12k] [Open 23]    |
+------------------------------------------------------------------+
| LEFT COL (60%)            | RIGHT COL (40%)                      |
| Compliance Trend          | Department Breakdown                  |
| (line chart, 12 weeks)    | (horizontal stacked bar)              |
|                           |                                       |
| Utilisation Heatmap       | Approval Pipeline                     |
| (calendar heatmap)        | (funnel or stacked bar)               |
+------------------------------------------------------------------+
```

### 4.2 KPI cards with gauges

Each KPI card: `bg-white rounded-xl shadow-sm p-6 border border-navy-100`

| KPI               | Visualisation                  | Thresholds                          |
|--------------------|-------------------------------|-------------------------------------|
| Compliance Rate    | Radial gauge (donut)          | >=90% green, 70-89% amber, <70% red |
| Avg Utilisation    | Radial gauge (donut)          | >=80% green, 60-79% amber, <60% red |
| Overtime Cost      | Large number + trend arrow    | Down arrow green, up arrow red      |
| Open Timesheets    | Large number + sparkline      | Decreasing green, increasing red    |

**Radial gauge implementation (Recharts):**
```jsx
<PieChart width={120} height={120}>
  <Pie
    data={[
      { value: percentage, fill: gaugeColour },
      { value: 100 - percentage, fill: '#F0F2F5' }
    ]}
    innerRadius={40}
    outerRadius={52}
    startAngle={90}
    endAngle={-270}
    dataKey="value"
  />
  <text x={60} y={60} textAnchor="middle" dominantBaseline="middle"
        className="text-xl font-bold fill-navy-700">
    {percentage}%
  </text>
</PieChart>
```

### 4.3 Compliance trend chart

- **Type:** Area chart with line (Recharts `<AreaChart>`).
- **X-axis:** Weeks (last 12 weeks).
- **Y-axis:** Compliance percentage (0-100%).
- **Target line:** Horizontal reference line at 90% in dashed green.
- **Area fill:** `fill="#F06B6B" fillOpacity={0.1}` (coral tint).
- **Line stroke:** `stroke="#F06B6B" strokeWidth={2}`.

### 4.4 Department breakdown

- **Type:** Horizontal stacked bar chart.
- **Segments:** Approved (green), Submitted (blue), Draft (navy-200), Missing (red).
- **Y-axis:** Department names.
- **X-axis:** Percentage (0-100%).

### 4.5 Utilisation heatmap

- **Type:** Calendar heatmap (grid of day cells, grouped by week).
- **Colour scale:** White (0%) -> coral-50 (25%) -> coral-100 (50%) -> coral (75%) -> navy (100%+).
- **Cell size:** `w-4 h-4` with `gap-0.5`.
- **Tooltip on hover:** Shows date + utilisation percentage.

### 4.6 Approval pipeline

- **Type:** Horizontal funnel or stacked bar showing: Total -> Submitted -> Approved.
- **Colours:** Navy (total), blue (submitted), green (approved).

---

## 5. Colour System -- Complete Reference

### 5.1 Status colours (functional)

| Status      | Background    | Text          | Border        | Badge bg      | Badge text    |
|-------------|---------------|---------------|---------------|---------------|---------------|
| Draft       | `bg-white`    | `text-navy-700` | `border-navy-100` | `bg-gray-100` | `text-gray-700` |
| Submitted   | `bg-blue-50`  | `text-blue-700` | `border-blue-200` | `bg-blue-100` | `text-blue-700` |
| Approved    | `bg-green-50` | `text-green-700` | `border-green-200` | `bg-green-100` | `text-green-700` |
| Rejected    | `bg-red-50`   | `text-red-700` | `border-red-200` | `bg-red-100` | `text-red-700` |
| Missing     | `bg-red-50`   | `text-red-500` | `border-red-200` | `bg-red-50`  | `text-red-600` |

### 5.2 Hour total colour logic

```typescript
function getHourColour(actual: number, target: number): string {
  const ratio = actual / target;
  if (ratio >= 1.1) return 'text-red-500';      // overtime
  if (ratio >= 1.0) return 'text-green-600';     // on target
  if (ratio >= 0.8) return 'text-amber-500';     // approaching
  return 'text-navy-200';                         // under-filled
}
```

### 5.3 Utilisation colour scale

```typescript
function getUtilisationColour(percentage: number): string {
  if (percentage >= 90) return 'bg-green-500';
  if (percentage >= 80) return 'bg-green-400';
  if (percentage >= 60) return 'bg-amber-400';
  if (percentage >= 40) return 'bg-amber-300';
  return 'bg-red-400';
}
```

### 5.4 Chart colour palette (ordered for data series)

```typescript
const CHART_COLOURS = [
  '#1E2A3A', // navy (primary series)
  '#F06B6B', // coral (secondary series)
  '#3B82F6', // blue
  '#22C55E', // green
  '#F59E0B', // amber
  '#8B5CF6', // violet (extended)
  '#EC4899', // pink (extended)
  '#14B8A6', // teal (extended)
];
```

---

## 6. Mobile-Responsive Grid Patterns

### 6.1 Breakpoint strategy

| Breakpoint | Layout                                                         |
|------------|----------------------------------------------------------------|
| `>=1024px` (lg) | Full weekly grid with all 7 day columns visible           |
| `768-1023px` (md) | Weekly grid with 5 day columns (Mon-Fri), weekends collapsed |
| `<768px` (sm) | **Day-card layout** -- single day view with swipe navigation |

### 6.2 Mobile day-card layout (< 768px)

The weekly grid collapses into a single-day vertical list (Harvest mobile pattern):

```
+------------------------------------------+
| < Mon, Mar 18 >              Total: 6.0h |
+------------------------------------------+
| Acme > Design                       3.0h |
| [tap to edit]                             |
|------------------------------------------|
| Acme > Dev                          2.0h |
| [tap to edit]                             |
|------------------------------------------|
| Internal > Admin                    1.0h |
| [tap to edit]                             |
|------------------------------------------|
| [+ Add entry]                             |
+------------------------------------------+
| [Mon] [Tue] [Wed] [Thu] [Fri] [Sat] [Sun]|
| [6.0] [6.0] [6.0] [4.0] [ -- ] [ -- ] [ -- ]|
+------------------------------------------+
```

**Key mobile specs:**

| Element               | Specification                                                  |
|-----------------------|----------------------------------------------------------------|
| Day selector          | Horizontal scrollable pill bar at bottom, `flex gap-1 overflow-x-auto` |
| Active day pill       | `bg-[#F06B6B] text-white rounded-full px-3 py-1`              |
| Inactive day pill     | `bg-navy-50 text-navy-700 rounded-full px-3 py-1`             |
| Entry card            | `bg-white rounded-lg p-4 shadow-sm border border-navy-100`    |
| Swipe gesture         | Swipe left/right to change day (use `react-swipeable` or CSS scroll-snap) |
| Tap to edit           | Opens bottom sheet with numeric keypad-style input             |
| Entry row height      | `min-h-[56px]` for comfortable touch targets                  |

### 6.3 Tablet grid (768-1023px)

- Keep grid layout but reduce project column to `min-w-[180px]`.
- Day columns: `w-12` (48px) with smaller `text-xs` font.
- Collapse weekend columns by default with "Show weekends" toggle.
- Sticky first column (project name) with horizontal scroll for days.

### 6.4 Mobile manager view

- Team table becomes a card list:
  ```
  +---------------------------------------+
  | A. Smith                    [Approve] |
  | 30 / 40h                   [Reject]  |
  | Status: Submitted                      |
  | [---|---|---|---|-  ]  (mini bar)      |
  +---------------------------------------+
  ```
- Each team member is a card with an inline mini progress bar.
- Bulk actions move to a floating action button (FAB) at bottom-right.

---

## 7. Recommended Chart Types

### 7.1 Chart catalogue

| Metric                     | Chart Type               | Library Component              | Notes                                  |
|----------------------------|--------------------------|-------------------------------|----------------------------------------|
| Weekly utilisation by person | Horizontal bar          | `<BarChart layout="vertical">` | Target reference line at 80%          |
| Compliance trend            | Area chart with line     | `<AreaChart>`                  | 12-week rolling, target line at 90%   |
| Department breakdown        | Horizontal stacked bar   | `<BarChart layout="vertical" stackId>` | Segments: approved/submitted/draft/missing |
| Hours by project            | Donut chart              | `<PieChart>` with `innerRadius` | Top 5 projects + "Other"             |
| Daily hours trend           | Vertical bar chart       | `<BarChart>`                   | 5-7 bars for the week, target line   |
| Overtime trend              | Line chart               | `<LineChart>`                  | Month-over-month with dollar values   |
| KPI gauges                  | Radial/donut gauge       | `<PieChart>` styled as gauge   | See implementation in section 4.2    |
| Submission calendar         | Calendar heatmap         | Custom grid or `<Tooltip>` grid | Colour intensity = compliance         |
| Team status distribution    | Pie chart                | `<PieChart>`                   | Segments by status (4 statuses)       |
| Approval pipeline           | Horizontal funnel        | Stacked bar or custom SVG      | Total -> Submitted -> Approved        |

### 7.2 Chart styling standards

```typescript
const CHART_CONFIG = {
  // Axis styling
  axisStroke: '#A8B5C4',          // navy-200
  axisTickFontSize: 12,
  axisTickFill: '#1E2A3A',        // navy-700
  axisTickFontFamily: 'Inter, system-ui, sans-serif',

  // Grid lines
  gridStroke: '#D6DCE4',          // navy-100
  gridStrokeDasharray: '3 3',

  // Tooltip
  tooltipBg: '#1E2A3A',          // navy
  tooltipText: '#FFFFFF',
  tooltipBorderRadius: 8,
  tooltipPadding: '8px 12px',

  // Reference lines (targets)
  referenceLine: {
    stroke: '#22C55E',            // green
    strokeDasharray: '6 4',
    strokeWidth: 2,
    label: { fill: '#22C55E', fontSize: 11 },
  },

  // Animation
  animationDuration: 600,
  animationEasing: 'ease-in-out',

  // Responsive
  aspectRatio: 16 / 9,           // use <ResponsiveContainer> with this ratio
};
```

### 7.3 Empty states

When charts have no data:

```
+----------------------------------+
|                                  |
|     [illustration/icon]          |
|     No data for this period      |
|     Adjust filters or date range |
|                                  |
+----------------------------------+
```

- Icon: `lucide:bar-chart-2` in `text-navy-200` at `w-12 h-12`.
- Text: `text-navy-200 text-sm text-center`.

---

## 8. Global Component Patterns

### 8.1 Typography

| Element           | Class                                          |
|-------------------|------------------------------------------------|
| Page title        | `text-2xl font-bold text-[#1E2A3A]`           |
| Section heading   | `text-lg font-semibold text-[#1E2A3A]`        |
| Card title        | `text-base font-medium text-[#1E2A3A]`        |
| Body text         | `text-sm text-[#1E2A3A]`                      |
| Muted/secondary   | `text-sm text-[#A8B5C4]`                      |
| Numbers in grids  | `text-sm font-mono tabular-nums text-[#1E2A3A]` |

### 8.2 Buttons

| Variant    | Class                                                                          |
|------------|--------------------------------------------------------------------------------|
| Primary    | `bg-[#1E2A3A] text-white hover:bg-[#141D28] px-4 py-2 rounded-lg font-medium transition-colors` |
| Accent/CTA | `bg-[#F06B6B] text-white hover:bg-[#E05555] px-4 py-2 rounded-lg font-medium transition-colors` |
| Secondary  | `bg-white text-[#1E2A3A] border border-[#D6DCE4] hover:bg-[#F0F2F5] px-4 py-2 rounded-lg font-medium transition-colors` |
| Ghost      | `text-[#1E2A3A] hover:bg-[#F0F2F5] px-4 py-2 rounded-lg font-medium transition-colors` |
| Danger     | `bg-[#EF4444] text-white hover:bg-red-600 px-4 py-2 rounded-lg font-medium transition-colors` |

### 8.3 Cards

```
bg-white rounded-xl shadow-sm border border-[#D6DCE4] p-6
```

Hover state for clickable cards: `hover:shadow-md transition-shadow`.

### 8.4 Sidebar navigation

- Width: `w-64` on desktop, collapsible to `w-16` (icons only).
- Background: `bg-[#1E2A3A]`.
- Active item: `bg-[#141D28] text-white border-l-4 border-[#F06B6B]`.
- Inactive item: `text-[#A8B5C4] hover:text-white hover:bg-[#141D28]`.
- Icons: Lucide icon set, `w-5 h-5`.

### 8.5 Toast notifications

- Position: Top-right, `fixed top-4 right-4 z-50`.
- Structure: `flex items-center gap-3 bg-white shadow-lg rounded-lg border-l-4 p-4 min-w-[320px]`.
- Border colour matches type: green (success), red (error), amber (warning), blue (info).
- Auto-dismiss: 5 seconds with progress bar.

### 8.6 Modal / bottom sheet

- Desktop: Centred modal with `backdrop-blur-sm bg-black/30` overlay.
- Mobile: Bottom sheet sliding up from bottom, `rounded-t-2xl`.
- Max width: `max-w-lg` for forms, `max-w-2xl` for detail views.

---

## 9. Interaction Patterns Summary

| Action                  | Desktop                          | Mobile                              |
|-------------------------|----------------------------------|-------------------------------------|
| Enter hours             | Click cell, type number          | Tap card, bottom sheet with numpad  |
| Navigate days           | Tab key / click column header    | Swipe left/right or tap day pill    |
| Add project row         | Click "+ Add row" button         | Tap "+ Add entry" at bottom of list |
| Submit timesheet        | Click "Submit" button (bottom-right) | FAB or sticky bottom bar "Submit" |
| Approve (manager)       | Click checkmark on row or bulk select | Swipe right on card or tap approve |
| Reject (manager)        | Click X, comment modal appears   | Tap reject, bottom sheet comment    |
| Copy last week          | Button below grid                | Button at top of day view           |
| Toggle favourite        | Click star icon on row           | Long-press entry card               |
| View week summary       | Always visible in grid footer    | Tap "Week Summary" tab at bottom    |

---

## 10. Accessibility Requirements

- All interactive elements must have `focus-visible:ring-2 focus-visible:ring-[#F06B6B] focus-visible:ring-offset-2`.
- Colour is never the sole indicator -- always pair with icons or text labels.
- Grid cells must be navigable via arrow keys (ARIA grid pattern).
- Minimum contrast ratio: 4.5:1 for text, 3:1 for large text and UI components.
- Status badges must include sr-only text (e.g., `<span class="sr-only">Status: Approved</span>`).
- All charts must have an accessible data table alternative (hidden by default, shown on toggle).

---

## 11. Tailwind Config Extensions

```javascript
// tailwind.config.js extend section
module.exports = {
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#F0F2F5',
          100: '#D6DCE4',
          200: '#A8B5C4',
          700: '#1E2A3A',
          800: '#141D28',
          900: '#0D1219',
        },
        coral: {
          50: '#FEF0F0',
          100: '#FCD5D5',
          DEFAULT: '#F06B6B',
          600: '#E05555',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
    },
  },
};
```

---

*End of design brief. All UI implementation agents must follow these specifications.*
