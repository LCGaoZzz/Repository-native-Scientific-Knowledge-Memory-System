# Advanced extension validation

Evaluated commit: f295befcdfcbb8c8cd355b06ebad478c1d424cf0. [Actual successful workflow run](https://github.com/LCGaoZzz/Repository-native-Scientific-Knowledge-Memory-System/actions/runs/48473377720). Exact selected log markers: [validation.json](validation.json).

| Check | Observed result |
|---|---|
| Unit/integration tests | 12/12 (real PDF text pages, no-text page, cache reuse/drift, provenance, permission/path and scope checks) |
| Actual pretrained multilingual E5 | 384-dim normalized vectors; Chinese query retrieved English calcium passage at rank 1; 3/3 vector cache reuse |
| Actual graphifyy 0.9.129 | 1 synthetic Python source, 3 graph nodes, 3 edges |
| Actual @tobilu/qmd 2.9.0 | 2 current synthetic records indexed; lexical and actual vector queries retrieved expected top-1 |
| Canonical core | Existing 24 tests and real Git CLI suite unchanged; [CI](https://github.com/LCGaoZzz/Repository-native-Scientific-Knowledge-Memory-System/actions/runs/48473377750) passed |

First Graphify run failed because the command-line backend value none was not supported by that version. Fixed by using documented GRAPHIFY_BACKEND=none and code-only extraction; rerun succeeded. No test was weakened. The dense model and tokenizer SHA-256 were verified before CPU inference. QMD's reranking/generative query mode is wired but not separately evaluated here. PDF backend extracts machine-readable text, not OCR/visual figures/validated table semantics. Synthetic tests are not project benchmark performance or scientific validation. No private project corpus or result is stored here.
