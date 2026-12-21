# Published stories

One JSON file per story, named `<slug>.json`. Only approved stories belong here, `"status": "ready"` until they get
their publication time with `npm run news:date`, then `"published"`: this
repository is public, so a draft committed here is published in its history. Keep drafts outside the repository and
review them with `npm run generate:preview -- <folder>` (see `docs/NEWS.md`).
