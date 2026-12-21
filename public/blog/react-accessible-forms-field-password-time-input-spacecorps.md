---
title: "Accessible React Forms: Field, Password, Time Input"
description: "How @spacecorps/components wires accessible React forms: Field passes aria attributes to inputs, plus a password toggle, 24-hour TimeInput and one spacing rule."
canonical: "https://spacecorps.tech/blog/react-accessible-forms-field-password-time-input-spacecorps.html"
date: "2026-12-19"
updated: "2026-12-19"
---

# Accessible React Forms: Field, Password, Time Input

SpaceCorps · 19 December 2026 · Design system

![A card for storybook: Field wires labels, hints, errors and aria attributes into Input, Select, DatePicker and more in @spacecorps/components, and form spacing is one rule](https://spacecorps.tech/blog/media/2026-12-19-storybook-forms.webp)

*A card for storybook: Field wires labels, hints, errors and aria attributes into Input, Select, DatePicker and more in @spacecorps/components, and form spacing is one rule*

Accessible React forms mostly come down to wiring: every control needs a label, a hint and an error that a screen reader can find, and every field needs the same spacing. In the SpaceCorps design system, a component called `Field` does that wiring, and the README documents the rules for passwords, dates, times and form spacing in unusual detail. This post walks through them, using only what the [README](https://github.com/SpaceCorps/storybook/blob/development/README.md) and the repository's stories say. For the rest of the library, see our [design system overview](https://spacecorps.tech/blog/spacecorps-design-system-react-component-library.html).

## What does Field wire up?

`Field` wraps a control and passes it `id`, `aria-describedby` (pointing at the hint and the error), `aria-invalid`, `aria-required`, `name` and `disabled`. The README lists the controls it reaches: `Input`, `Textarea`, `Select`, `Checkbox`, `Switch`, `RadioGroup`, `NumberInput`, `DatePicker`, `DateRangePicker`, `TimeInput` and `MultipleSelector`. The [react-hook-form](https://react-hook-form.com) `FormItem` provides the same context.

Some rules are worth knowing before you rely on it:

-   A prop on the control itself wins over what `Field` supplies.
-   `required` sets `aria-required` and the label asterisk, never the native attribute.
-   Never derive an `id` from a `name`: `Field` generates a unique one.
-   Without a `Field` there is no wiring.
-   Dialogs, alert dialogs, sheets and popovers reset the field context for what they contain; wrap any other portalled overlay in `FieldReset`, and build a custom control on `useFieldControl(props)`.

The source is in [field.tsx](https://github.com/SpaceCorps/storybook/blob/development/src/components/ui/field/field.tsx). The Radix-based primitives underneath come from [Radix UI](https://www.radix-ui.com).

![The Field story from the repository's visual snapshots: an Organisation name label, a text input and the hint As registered with Bolagsverket](https://spacecorps.tech/blog/media/react-accessible-forms-field-password-time-input-spacecorps-2.webp)

This is the repository's committed `ui-field--default` baseline, cropped; the label and hint text are the story's sample copy.

## How should form fields be spaced?

The README calls spacing one rule. `Field` and `FormItem` space their own label, control, hint and message with `gap-1.5`, and whatever stacks the fields spaces the steps between them. Put an error `Alert`, every field and the submit button in one `flex flex-col gap-4` (or `grid gap-4`) container. Without it a bare `<form>` stacks them with no gap, so the next label sits on the input above and the button on the last input. The README's example:

```tsx
<form onSubmit={signIn} className="flex flex-col gap-4">
  <Field label="Username" name="username">
    <Input autoComplete="username" />
  </Field>
  <Field label="Password" name="password" hint="At least 12 characters">
    <Input type="password" autoComplete="current-password" />
  </Field>
  <Button type="submit">Sign in</Button>
</form>
```

The stories `SignInSpacing` and `SignInSpacingWithFormComponents` under `Patterns/Auth forms` measure this, and a test file, [auth-forms.test.tsx](https://github.com/SpaceCorps/storybook/blob/development/tests/auth-forms.test.tsx), sits beside them. The [auth forms stories](https://github.com/SpaceCorps/storybook/blob/development/src/stories/auth-forms.stories.tsx) also cover login, passkey login, sign-up, change password, two-factor and an email field.

![The SignInSpacing story snapshot: an error alert reading Could not sign in, Username and Password fields with a reveal icon, and a Sign in button, evenly spaced](https://spacecorps.tech/blog/media/react-accessible-forms-field-password-time-input-spacecorps-3.webp)

The image is the `patterns-auth-forms--sign-in-spacing` baseline, cropped. It is a snapshot of a story, not a real sign-in page.

## How does the password input behave?

`type="password"` renders a wrapper with a show and hide button, on by default; pass `passwordToggle={false}` for PINs, or when you flip `type` with your own button. The button keeps one name, "Show password", with `aria-pressed`. It keeps focus and caret, swaps the type on the same element, and puts `type="password"` back before submit, on form reset and on page hide. A disabled field never shows its secret. `revealed` and `onRevealedChange` share one reveal state across fields, and Edge's own reveal eye is hidden.

Autocomplete has rules too. A plain text `Input` renders `autocomplete="off"` and `data-1p-ignore`; an explicit token such as `username`, `current-password`, `new-password` or `one-time-code` turns that off. A password input with no token warns in development, so always pass `"current-password"` or `"new-password"`. The tokens follow the [HTML autofill attribute](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#autofill) spec.

## What about dates and times?

`DatePicker` and `DateRangePicker` use ISO `yyyy-mm-dd` strings, show and accept that format, start the week on Monday (`weekStartsOn`), and support `min`, `max` and `locale`. ArrowDown in the text field opens the calendar on the selected day, and closing returns focus to the field. `DateRangePicker` submits `{name}-from` and `{name}-to` through hidden inputs.

`TimeInput` is a 24-hour `HH:MM` text field whatever the browser locale, where a native `<input type="time">` would show `09:00 AM`. Typing `930` or `0930` becomes `09:30`, ArrowUp and ArrowDown step by `step` minutes and PageUp and PageDown by an hour. AM/PM is refused, including a pasted `1:30 PM`, which stays `aria-invalid` and is discarded with an announcement when you leave the field. A value with seconds such as `09:30:00` is read as `09:30`. There is also `TimeCalendar`, a month grid and week time-grid for tracked time.

## How is this checked?

The README says accessibility audits run through `@storybook/addon-a11y` and axe on the stories, fail on any violation by default, and need a written reason to opt out. There is also a keyboard sweep and visual-regression baselines. For background on keyboard patterns, the [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/) are the usual reference, and [WCAG 2.2](https://www.w3.org/TR/WCAG22/) is the standard that axe's rules map to. Neither is cited by the README; they are our pointers. The video below is a third-party introduction to accessibility tests in Storybook.

[Storybook Test Bootcamp week 8: Accessibility tests](https://www.youtube-nocookie.com/embed/7hsSkvXJjYg)

*Storybook Test Bootcamp week 8: Accessibility tests, by Chromatic. A third-party introduction, not a SpaceCorps video.*

The README also says gamepad navigation is opt-in and "untested on a physical pad", a good example of the plain labelling in this repository. You can try the forms in the [hosted Storybook](https://storybook.spacecorps.tech).

## Questions people ask

### Do I have to use Field for every control?

Yes for the wiring: the README states that without a `Field` there is none. You can still set `aria-*` props on a control by hand, and a prop on the control wins over `Field`.

### Does it work with react-hook-form?

The README says the react-hook-form `FormItem` provides the same context as `Field`, and that form spacing applies to both. It does not describe further integration.

### Is it on npm?

No. It is published to GitHub Packages and marked `restricted`, so you need a token with `read:packages`. The development branch is at 0.3.0 while the latest release is v0.2.3.

## Try it

Open the [hosted Storybook](https://storybook.spacecorps.tech) and the [repository](https://github.com/SpaceCorps/storybook), then see the [chart components](https://spacecorps.tech/blog/react-charts-area-bar-sankey-gauge-spacecorps-components.html) in the same library. The design system also underpins [open-accounting-sweden](https://spacecorps.tech/blog/open-source-bookkeeping-sweden-self-hosted-rust.html). For the game and the engine, see the [SpaceCorps 2027 blog](https://play.spacecorps.tech/blog/) and the [Space3d blog](https://space3d.dev/blog/).

## More from the blog

-   [SpaceCorps Design System: React Components and Storybook](https://spacecorps.tech/blog/spacecorps-design-system-react-component-library.html)
-   [Twitter CLI: Search and Scrape X Tweets in Rust](https://spacecorps.tech/blog/twitter-cli-search-scrape-tweets-profiles-threads-rust.html)
-   [HeyReach CLI: LinkedIn Outreach from the Terminal](https://spacecorps.tech/blog/heyreach-cli-linkedin-outreach-campaigns-leads-rust.html)
-   [Tic CLI: Swedish Company Lookup from the Terminal](https://spacecorps.tech/blog/tic-cli-swedish-company-lookup-beneficial-owners-rust-ai-agents.html)

- [React Chart Components: SpaceCorps Design System](https://spacecorps.tech/blog/react-charts-area-bar-sankey-gauge-spacecorps-components.html)
- [Gilect: React WebGL Glass UI, Mirror Pattern](https://spacecorps.tech/blog/gilect-react-webgl-glass-ui-mirror-pattern-three-fiber.html)
