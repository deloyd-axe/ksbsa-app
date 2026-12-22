> Note: this reference describes the admin-desk colour-role contract (shared tokens). For the student mobile app, `design-system.md` is binding: secondary buttons/inline actions/download buttons are neutral `--control-bg` with ink icons, `--blue-tint` is state/focus only, and the student app keeps blue course codes.

# Colour roles, icon colour and information relevance (admin / desk surfaces)

Applies to working admin surfaces (Resource Desk admin, operations desks) on both the HTML
prototype and the Expo port. The student/main-user app keeps its own warmer rules (blue
course codes, pill buttons); the desk is stricter: **colour is information, not decoration**.

## 1. The role system

Roughly 95% of every screen is neutral. Every colour must answer: *can I tap it, is it
selected, or what state is it in?* If none of those, it is a neutral token.

| Token | Light | Dark | Job |
| --- | --- | --- | --- |
| paper | `#FDFDFC` | `#0E1014` | page ground |
| surface | `#FFFFFF` | `#171A20` | sheets, surfaces on tinted ground |
| tile | `#F6F7F9` | `#171A20` | grouping blocks, neutral icon tiles, notices |
| field | `#F2F3F5` | `#1D2129` | inputs, chips, segmented track, avatars, icon tiles |
| stage | `#EFEFEC` | `#07080B` | preview backdrop |
| ink | `#15171C` | `#F3F1EA` | titles, values |
| ink2 | `#3F3D38` | `#C9C5BA` | body, list labels, icon emphasis |
| muted | `#5C584F` | `#A6A299` | metadata, placeholders, default icons (darkened in the type pass — ≥ 6.6:1) |
| line / lineStrong | 5% / 10% ink | 10% / 18% ink | hairlines only when grouping fails without them |

### Accent (blue) = interactive / selected only

Allowed: primary buttons, ghost/text buttons, focus rings and focused inputs, active segment,
active chip, active tab pill (tint bg + ink text), selected option cards/radios, section links
("See all"), inline text actions, real links (`wa.me`, mail), selection checkmarks, progress
bars, and the two brand surfaces below.

Banned — use `ink` / `ink2` / `muted`: course codes and identifiers, role labels
(owner = ink, super-admin = ink2, editor = muted), static icons, info notices, success cards,
avatar backgrounds, or any word coloured just for emphasis. If a label feels flat, fix weight,
size or spacing before reaching for hue.

Sanctioned accent surfaces (the only filled colour blocks): the sign-in stage and the home
figures card (plus the white emblem mark on each). No gradients, glows, glass, coloured
shadows or tinted cards beyond those.

### Status = text only, quiet tones

| Meaning | Light | Dark | Use for |
| --- | --- | --- | --- |
| success | `#1F7A4D` | `#6FD3A0` | Live, Ready, Saved |
| warn | `#7F5A17` | `#D9B077` | Pending, Hidden, Missing |
| danger | `#B3261E` | `#FF8A80` | destructive actions, validation errors |

Apply to words (or a small icon directly beside those words). Never a filled pill or card,
never an icon tile. Error notices get `dangerTint` (`#F8ECEA` / `#2A1B1A`); info notices are
neutral (`tile` bg + `muted`). `blueTint` (`#E7EFFA` / `#16233A`) is for selection / active
tab pill / focus only.

**Avatars:** one neutral treatment — `field` bg, `ink2` initials. No multi-hue tint palettes.

## 2. Icons are monochrome by default

Stop icon colourisation. Allowed exceptions, exhaustive:

1. Tab bar: inactive `muted`, active `blueInk` on the tint pill.
2. Interactive action icons inherit the action's text colour (blue on a text button/link,
   white on a solid button, ink on a primary row).
3. Destructive icons take `danger`.
4. Selected-state marks (radio/check) take the accent.
5. File-type glyphs keep their format colours — the colour encodes the format.

No coloured icon background tiles (no `blueTint`/`dangerTint`/`success` squares around glyphs,
no "primary tone" on action rows). If a tile is needed, use `field`/`tile` with a neutral glyph.
Row icons are plain (no tile at all) at `muted`. A warning row does not recolour its icon; the
status word carries `warn`.

Custom glyphs: see the `icon-design` skill (24 grid, 1.8 stroke, plain grounded metaphor) and
the host-sprite workflow below.

## 3. Forms: everything compulsory, errors only at submit

- No "Required" / "Optional" tags printed on short working forms (request access, add admin,
  add course, upload metadata). Strip them app-wide once the rule is set, not just on one form.
- Turn native tooltip validation off (`noValidate` on web) and handle it in the submit handler.
- On empty submit show one specific line naming the gaps:
  `Please fill in: Full name, Contact (WhatsApp).` Separate messages for invalid email,
  over-long values, already on the team, already pending.
- Mirror the same required checks in the worker with field-specific 400 messages; never trust
  only the client.
- Request-access fields: Full name · Work email · Contact (WhatsApp) · What will you help with?
  Store the contact and expose it to admins as a `wa.me` link.
- Success replaces the form; the confirmation is a receipt only: check mark, "Request sent",
  "Admins will review your request and get in touch." No role names, no approval workflow, no
  "sign in once approved" explanation.

## 4. Information relevance on working screens

Show what the admin identifies, decides or acts on; cut explanations of the system.

Keep on Team & access: title + admin count, pending requests (name, email, time, Pending,
contact link, what they will help with, the decisions), admin rows (neutral avatar, name,
email, role text, `(you)`), Add admin, actions.

Cut: permission checklists ("Owner permissions" tick lists), role summaries ("Runs the desk
from the door"), footnotes ("Role changes take effect…", "X is the workspace owner"), action
subtitles that re-explain capability ("Can manage courses…", "Keeps upload access…"),
"Only the owner can…" hints, role-choice explanations in add/request sheets. Keep at most a
consequence note on destructive actions ("Loses access immediately").

This is the same instinct as "the user does not need superadmin/owner explained": working
screens are tools, not manuals. If a subtitle only tells what a button already says (e.g.
"Invite an editor or super admin"), reduce it to the mechanic ("Invite by email").

## 5. Making it stick

- Write the settled rules into a repo rules file (`admin/RULES.md` or equivalent) at the moment
  the user asks, with sections for colour, icons, info discipline, typography, layout, motion,
  copy, roles, assets, platform and a final review checklist. Link it from `DESIGN.md`/README and
  tell the user it overrides taste debates.
- Record machine-readable roles in `shared/tokens.json` (`colorRoles`, `icons`, custom glyph
  list) so future sessions read the same contract.
- When trimming or recolouring, grep for every usage of the primitive (`blueInk`, `blueTint`,
  `success`, `warn`, `dangerTint`, `avatar--tint`, `action-row__icon`, `quick-row__icon`) and
  sweep the class in both the prototype CSS/JS and the Expo theme/ui/screens in one pass so the
  two deliverables never diverge.
- Verify light **and** dark at phone width; render screenshots; run `tsc --noEmit` on the Expo
  app and the portal app/worker; never leave `dist-web/` behind.

## 6. Quick audit before calling it done

- [ ] Neutrals carry ~95%; only sign-in stage + home figures card are filled colour.
- [ ] Blue only on tappable/selected things, links, focus, progress.
- [ ] Status colour text-only, correct meaning, quiet tone.
- [ ] No coloured icon tiles; icons monochrome except the five exceptions.
- [ ] Avatars single neutral tone.
- [ ] No Required/Optional tags; errors only on submit, listing missing fields.
- [ ] Access screens carry identity, status, actions — no checklists/summaries/footnotes.
- [ ] Confirmation screens only confirm.
