# Xmas gift import (JSON)

On `xmas.branam.us`, the admin's **New gift** page (the button on the Gifts page) has **Import JSON**: paste a list or
pick a `.json` file. Each entry becomes a new gift with no tag and its own box ID.

```json
[
  { "name": "Lego Castle", "recipient": "Judah", "status": "In hand", "notes": "from Grandma" },
  { "name": "Dog chew", "recipient": "Beckett", "status": "Ordered" },
  { "name": "Scarf" }
]
```

| Key | Required | Meaning |
|---|---|---|
| `name` | yes | What the gift is, 1 to 200 characters |
| `recipient` | no | Who it is for, up to 50 characters. A family member, `Mom`, `Dad`, `Beckett`, `Lola` or `Everyone` (a present for anyone) in any case takes that spelling (the admin's name or `Jonathan` shows as `Dad`, `Tiffany` as `Mom`); any other name is kept as typed |
| `status` | no | `Not purchased` (default), `Ordered`, `Delivered`, `In hand`, `Wrapped` or `Under the tree`, any case; the codes `not_purchased` ... `under_tree` also work |
| `notes` | no | Free text, up to 2000 characters |

- Up to 500 gifts at a time.
- One bad entry (unknown key, unknown status, missing name) and
  nothing is added; the message names the entry, counting from 1.
- A gift is skipped when one with the same name and recipient already exists
  (retired ones too) or appears earlier in the file. Case and surrounding spaces
  are ignored, `Dad` and `Mom` match the names they stand for, and no recipient
  matches only no recipient. The screen lists what was skipped.
- Use straight quotes; some iPhone keyboards type curly ones.

API: `POST /api/xmas/admin/gifts/import` with `{ "gifts": [ ... ] }`.
