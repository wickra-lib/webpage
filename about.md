---
title: "About Wickra — streaming-first technical indicators library"
titleTemplate: false
description: "What Wickra is and why it exists: one Rust core for 515 streaming technical indicators, native in ten languages, the same code for backtest and live."
---

# About Wickra

Wickra is a multi-language technical-analysis library with a Rust core and
first-class bindings for **Python, Node.js and WASM, plus a C ABI that C, C++,
C#, Go, Java and R link against**. Every indicator
is a state machine that updates in **O(1) per new data point**, so live trading
bots and historical backtests share the exact same implementation — no separate
"streaming" and "batch" code paths to drift apart.

## What makes it different

Plenty of TA libraries are fast. Wickra's edge is **breadth with reach**: 515
indicators that all update in O(1) per tick and ship natively to ten language
targets from a single engine. See the
[indicators overview](https://docs.wickra.org/Indicators-Overview) for the full
catalogue.

- **Streaming-first.** Each `update` advances internal state in constant time —
  no recomputation over history, the same call whether you feed a 50,000-bar
  backtest or one live tick.
- **One engine, ten languages.** The Rust core ships as a crate, Python wheels,
  a Node native addon and a WASM bundle, plus a C ABI that C, C++, C#, Go, Java
  and R link against. No language has formulas of its own, and CI replays all 515
  indicators through each of them against values recorded from the Rust core, to
  [stated tolerances](https://docs.wickra.org/FAQ#do-all-the-language-bindings-compute-the-same-values).
- **Install-free.** `pip install wickra`, `npm install wickra`,
  `cargo add wickra` — no system dependencies, no C toolchain, no build step.
- **Safe by construction.** Every `update` validates its input, runs a real
  warmup before it emits a value, and returns an `Option`/`None`/`NaN` during
  warmup so a single bad tick can't silently poison the state.

## On speed — and the deliberate trade-off

Wickra is not the fastest TA crate, and that is a choice rather than a ceiling.
The leaner Rust crates win several micro-benchmarks, and those losses are
[shown rather than hidden](/benchmarks). The gap exists because Wickra keeps its
guarantees — input validation, a real warmup contract, NaN-safety — instead of
handing back a bare `f64` from the first tick. What no other library matches is
the *combination*: catalogue size, native O(1) streaming, NaN-safety, and ten
first-class language targets at once.

## Why it exists

Wickra started as a personal itch. The existing TA libraries never quite fit the
projects being built on them, so the decision was to build one from the ground
up — partly to learn, partly for the genuine enjoyment of taking something that
already exists and trying to do it differently, and ideally better. It is open
source because the useful version of that itch is the one other people can build
on too.

## The family around it

The core is the foundation of twenty-three further products under
[wickra-lib](https://github.com/wickra-lib) — a backtester, an exchange client,
a screener, a proof system, a terminal, a `no_std` build for bare metal, and
more. Each is its own Rust core with the same ten-language binding surface, the
same release pipeline and the same byte-for-byte golden check; the
[ecosystem section](/#ecosystem) lists them by layer.

## Open source

Wickra is dual-licensed under **MIT OR Apache-2.0** — use it, fork it, modify
it, redistribute it, commercially or not. Issues and pull requests are welcome.

- **Source:** [github.com/wickra-lib/wickra](https://github.com/wickra-lib/wickra)
- **Documentation:** [docs.wickra.org](https://docs.wickra.org)
- **Packages:** [crates.io](https://crates.io/crates/wickra) ·
  [PyPI](https://pypi.org/project/wickra/) ·
  [npm](https://www.npmjs.com/package/wickra) ·
  [NuGet](https://www.nuget.org/packages/Wickra) ·
  [Maven Central](https://central.sonatype.com/artifact/org.wickra/wickra) ·
  [Go module](https://pkg.go.dev/github.com/wickra-lib/wickra-go/v2) ·
  [r-universe](https://wickra-lib.r-universe.dev)

## Maintainers and contact

Wickra is maintained by [kingchenc](https://github.com/kingchenc). Questions,
bug reports and feature requests go to the
[issue tracker](https://github.com/wickra-lib/wickra/issues); anything else to
**[support@wickra.org](mailto:support@wickra.org)**. Security problems are
reported privately — see the [security policy](/security).

## How a release happens

Every change lands through a pull request with signed commits and a full CI run
across all ten languages. A release is a signed version tag: CI then builds and
publishes the same version to crates.io, PyPI, npm, NuGet, Maven Central, the
Go module proxy and r-universe in one pipeline, and records it in the
[changelog](https://github.com/wickra-lib/wickra/blob/main/CHANGELOG.md) and the
[release notes](https://github.com/wickra-lib/wickra/releases).

## Disclaimer

Wickra is an indicator toolkit, **not a trading system**. The values it computes
are deterministic transforms of the input data — they are not financial advice
and they do not predict the market. Any use of this library in a production
trading context is at your own risk. The library is provided **as is**, without
warranty of any kind; see the [license](https://github.com/wickra-lib/wickra#license)
for the full terms.
