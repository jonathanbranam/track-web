# Xmas gift import (JSON)

On `xmas.branam.us`, the admin's Gifts page has **Import JSON**: paste a list or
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
| `recipient` | no | Who it is for, up to 50 characters. A family member, `Mom`, `Dad`, `Beckett` or `Lola` in any case takes that spelling (the admin's name or `Jonathan` shows as `Dad`, `Tiffany` as `Mom`); any other name is kept as typed |
| `status` | no | `Not purchased` (default), `Ordered`, `Delivered`, `In hand`, `Wrapped` or `Under the tree`, any case; the codes `not_purchased` ... `under_tree` also work |
| `notes` | no | Free text, up to 2000 characters |

- Up to 500 gifts at a time.
- All or nothing: one bad entry (unknown key, unknown status, missing name) and
  nothing is added; the message names the entry, counting from 1.
- Importing the same file twice adds the gifts twice.
- Use straight quotes; some iPhone keyboards type curly ones.

API: `POST /api/xmas/admin/gifts/import` with `{ "gifts": [ ... ] }`.
