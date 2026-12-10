# Repository-native Scientific Knowledge & Memory System (RSKMS)

**Executable scientific memory core (v0.1.0, Node.js 20+), optional advanced retrieval (v0.2 extension), and managed Agent governance (policy v1).** Git is the durable source of truth, not a private agent database. No model keys, external services or raw data uploads required.

## Adopt RSKMS in an existing research repository

**Start with [the existing-project adoption and AGENTS.md upgrade contract](docs/ADOPT_EXISTING_REPOSITORY.md)** and [Chinese Agent task prompt](STUDENT_PROMPT.zh-CN.md). Installing the engine alone is incomplete. In the same project PR, upgrade the target's own AGENTS.md without overwriting its scientific governance, wire its campaign handoff and CI, initialize or migrate its own evidence ledger, verify actual coverage and preserve review boundaries. The managed-block tool supports plan, apply, check and render; it is not an automatic scientific compiler or whole-repository installer.

## What works now
- Immutable source references (Git commit + blob SHA + exact evidence anchor); fail-closed active-source drift detection.
- Append-only claim ledger, scope-aware supersession and explicit unresolved conflicts. Current is not accepted science.
- Evidence-linked BM25 retrieval with Chinese character/bigram support, explicit history, typed claim graph and context rendering.
- Reproducible retrieval comparison against frozen source documents, with evidence hit rate, stale exposure, and character budget (not LLM accuracy).
- Git inventory, local validation and append-only delta application. All core processing stays offline.

## Run
From a target Git repository, set `RSKMS_ROOT` if running elsewhere.
```sh
node /path/to/rskms/test/core.test.cjs
node /path/to/rskms/src/cli.cjs init "Project name"
node /path/to/rskms/src/cli.cjs inventory HEAD
node /path/to/rskms/src/cli.cjs validate
node /path/to/rskms/src/cli.cjs search "scientific question"
node /path/to/rskms/src/cli.cjs search "old conclusion" --history
node /path/to/rskms/src/cli.cjs graph
node /path/to/rskms/src/cli.cjs neighbors "entity"
node /path/to/rskms/src/cli.cjs render
node /path/to/rskms/src/cli.cjs apply proposed-delta.json
node /path/to/rskms/src/cli.cjs evaluate knowledge/evals/cases.json
```

See [protocol](docs/PROTOCOL.md), [schema](schema/ledger.schema.json), [English managed Agent policy](templates/AGENTS.md), and [Chinese managed Agent policy](templates/AGENTS.zh-CN.md). Keep private project claims, source excerpts, private inventories and benchmark results in their own authorized repository; never copy them into this public infrastructure.

## Limits and roadmap
The dependency-free core implements lexical BM25 and typed claim–evidence graphs. The optional advanced extension implements local E5 embeddings/Hybrid, Graphify AST, QMD and authorized page-level PDF text extraction. It does not automatically understand scientific results, independently verify literature, perform OCR/complex-layout interpretation, or establish causality. No claim is scientifically certified by this software. Docling/PaperQA/LightRAG remain potential optional extensions. Use authorized source allowlists; static validation cannot decide redistribution rights, truth, hidden contradictions, or detect every secret. The same curation/evaluation author can bias retrieval evaluations; use held-out questions and independent agents for stronger claims.

Run `npm test` for core, real Git CLI integration, and managed Agent policy tests; `node src/cli.cjs gate BASE_COMMIT` checks append-only history and knowledge update discipline after committing a research change.

`source-search QUERY` retrieves raw source chunks for exploration (historical material may appear). Evaluation now reports both whole-document and 1,200-character overlapping-chunk BM25 baselines. This comparison assesses evidence retrieval and payload size, not generative answer accuracy.

## Optional advanced retrieval

[Advanced extension](advanced/README.md): local pretrained multilingual E5 dense retrieval and hybrid RRF, page-provenanced PDF text ingestion, isolated Graphify code navigation and QMD adapters. The original dependency-free core is unchanged. See the advanced CI workflow for actual model/adapter tests; do not equate a wrapper or fixture with verified private-project performance.
