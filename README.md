<a href="https://geront.org">
  <img width="100%" src="https://github.com/Govind-Prakash/Govind-Prakash/blob/main/Images/Geront%20Banner.jpg?raw=true">
</a>

# Geront.org

Source for [geront.org](https://geront.org) — the aging research intelligence layer.

A map of every researcher, lab, institute, paper, grant, trial, and conference in the aging field, with an LLM that answers questions by citing the field's own literature.

## Status

**Phase 0 — Clean slate.** Next.js scaffold is live; section stubs are in place; data pipelines come online in Phase 1.

See `../PLAN.md` for the full roadmap.

## Tech Stack

- **Framework:** Next.js 16 (App Router) + TypeScript + Tailwind v4
- **Hosting:** Vercel
- **Database:** Supabase (Postgres + pgvector) — Phase 1+
- **Auth:** ORCID OAuth via Auth.js — Phase 2+
- **LLM:** Anthropic Claude API with prompt caching — Phase 4+
- **Pipelines:** Python scripts on scheduled GitHub Actions

## Local development

```bash
npm install
npm run dev
```

Opens at [http://localhost:3000](http://localhost:3000).

Other commands:

```bash
npm run build   # production build
npm run start   # run production build locally
npm run lint    # ESLint
```

## Related Projects

- [gerontapp](https://github.com/Govind-Prakash/gerontapp) — currently shelved, see `PLAN.md` §10
- [govind.geront.org](https://github.com/Govind-Prakash/govind.geront.org) — personal site under the geront.org domain
- [LeukAI](https://github.com/Govind-Prakash/LeukAI) — AI-driven AML prediction project

## License

TBD
