---
layout: home
title: Wickra — streaming-first technical indicators in Rust
titleTemplate: false

hero:
  name: "Wickra "
  text: "Streaming-first technical indicators."
  tagline: "515 indicators with a Rust core, native Python, Node.js, WASM + C ABI hub → C, C++, C#, Go, Java, R. Same code for backtest and live tick. Install-free."
  image:
    src: /wickra-mark.svg
    alt: Wickra
    width: 320
    height: 320
  actions:
    - theme: alt
      text: Wiki
      link: https://docs.wickra.org/
    - theme: brand
      text: Live demo
      link: /demo
    - theme: alt
      text: View on GitHub
      link: https://github.com/wickra-lib/wickra
    - theme: alt
      text: Benchmarks
      link: /benchmarks

features:
  - icon: ⚡
    title: O(1) per tick
    details: Every indicator is a state machine. Streaming updates are constant-time — no recomputing over history on every new bar.
  - icon: 🦀
    title: Rust core, five targets
    details: One implementation in Rust. Python (PyO3), Node (napi-rs), browsers (wasm-bindgen) and Rust itself all share it, plus a C ABI any C-capable language links against.
  - icon: 📦
    title: Zero dependencies
    details: "pip install wickra works on Windows without a C toolchain. So does npm install wickra. And cargo add wickra. Zero system deps — and zero third-party packages, in every language. Not even NumPy."
  - icon: 🧪
    title: 100 % covered
    details: Reference-value tests for every indicator, plus property tests for the streaming invariants. CI runs them on Linux, macOS and Windows.
  - icon: 🔄
    title: batch == streaming
    details: Feed prices one by one or hand the whole vector at once — same numeric output, same warmup, same NaN profile. Pinned by tests.
  - icon: 🌐
    title: One result in every language
    details: All 515 indicators are replayed in CI through Rust, Python, Node.js, WASM, C, C++, C#, Go, Java and R and compared with the Rust core's recorded values. 462 are plain IEEE-754 arithmetic with the same bits everywhere; 53 call the platform's math library, whose last bit may differ.
  - icon: 📈
    title: Native data layer
    details: "A CSV candle reader, tick-to-candle aggregator, timeframe resampler, live Binance WebSocket feed and historical REST fetcher — native in all 10 languages, pulling zero third-party packages. No pandas, no ws, no jackson."
---

<script setup>
const installTabs = [
  { label: 'Python', lang: 'bash', code: 'pip install wickra' },
  { label: 'Node',   lang: 'bash', code: 'npm install wickra' },
  { label: 'Rust',   lang: 'bash', code: 'cargo add wickra' },
  { label: 'WASM',   lang: 'bash', code: 'npm install wickra-wasm' },
  { label: 'C',      lang: 'bash', code: '# prebuilt wickra.h + library:\n# github.com/wickra-lib/wickra/releases' },
  { label: 'C#',     lang: 'bash', code: 'dotnet add package Wickra' },
  { label: 'Go',     lang: 'bash', code: 'go get github.com/wickra-lib/wickra-go/v2' },
  { label: 'Java',   lang: 'xml',  code: '<!-- Maven Central -->\n<dependency>\n  <groupId>org.wickra</groupId>\n  <artifactId>wickra</artifactId>\n  <version>2.2.1</version>\n</dependency>' },
  { label: 'R',      lang: 'bash', code: 'install.packages("wickra", repos = "https://wickra-lib.r-universe.dev")' },
]

const pyCode = `import wickra as ta

rsi = ta.RSI(14)
for price in live_feed:
    v = rsi.update(price)
    if v is not None and v > 70:
        print('overbought', v)`

const nodeCode = `import { RSI } from 'wickra'

const rsi = new RSI(14)
for (const price of liveFeed) {
  const v = rsi.update(price)
  if (v != null && v > 70) console.log('overbought', v)
}`

const rustCode = `use wickra::{Indicator, Rsi};

let mut rsi = Rsi::new(14)?;
for price in live_feed {
    if let Some(v) = rsi.update(price) {
        if v > 70.0 { println!("overbought {v}"); }
    }
}`

const wasmCode = `import { RSI } from 'wickra-wasm'

const rsi = new RSI(14)
for (const price of liveFeed) {
  const v = rsi.update(price)
  if (v != null && v > 70) console.log('overbought', v)
}`

const cCode = `#include "wickra.h"

struct Rsi *rsi = wickra_rsi_new(14);
for (size_t i = 0; i < n; ++i) {
    double v = wickra_rsi_update(rsi, prices[i]);
    if (v == v && v > 70.0)   /* v == v is the NaN check */
        printf("overbought %.2f\\n", v);
}
wickra_rsi_free(rsi);`

const csharpCode = `using Wickra;

using var rsi = new Rsi(14);
foreach (var price in feed)
{
    var v = rsi.Update(price);
    if (double.IsFinite(v) && v > 70.0)
        Console.WriteLine($"overbought {v:F2}");
}`

const goCode = `import wickra "github.com/wickra-lib/wickra-go/v2"

rsi, _ := wickra.NewRsi(14)
defer rsi.Close()
for _, price := range liveFeed {
    v := rsi.Update(price)
    if !math.IsNaN(v) && v > 70.0 {
        fmt.Printf("overbought %.2f\\n", v)
    }
}`

const rCode = `library(wickra)

rsi <- Rsi(14)
for (price in live_feed) {
  v <- update(rsi, price)
  if (!is.na(v) && v > 70) message("overbought ", v)
}`

const javaCode = `import org.wickra.Rsi;

try (Rsi rsi = new Rsi(14)) {
    for (double price : liveFeed) {
        double v = rsi.update(price);
        if (Double.isFinite(v) && v > 70.0)
            System.out.printf("overbought %.2f%n", v);
    }
}`

const snippetTabs = [
  { label: 'Python', lang: 'python',     code: pyCode },
  { label: 'Node',   lang: 'javascript', code: nodeCode },
  { label: 'Rust',   lang: 'rust',       code: rustCode },
  { label: 'WASM',   lang: 'javascript', code: wasmCode },
  { label: 'C',      lang: 'c',          code: cCode },
  { label: 'C#',     lang: 'csharp',     code: csharpCode },
  { label: 'Go',     lang: 'go',         code: goCode },
  { label: 'Java',   lang: 'java',       code: javaCode },
  { label: 'R',      lang: 'r',          code: rCode },
]
</script>

<div style="max-width: 1140px; margin: 64px auto 0; padding: 0 24px;">

## Install in 30 seconds {#install}

<InstallTabs :tabs="installTabs" />

## A streaming RSI in every language {#snippets}

<InstallTabs :tabs="snippetTabs" />

## Who it is for {#use-cases}

The same indicator object serves three workflows without a code change. For
**live trading**, the optional Binance Spot WebSocket adapter pushes ticks
straight into an indicator that updates in constant time, so per-tick latency
stays flat even after a session has run for hours. For **backtesting**, you can
replay a full history through that very same struct and trust that batch and
streaming produce identical output — the equivalence is pinned by
reference-value tests. For **research**, the Rust core and the Python, Node.js,
WASM, C, C++, C#, Go, Java and R bindings all share one implementation, so a notebook prototype and a
production service in another language run the same formulas.

## Requirements {#requirements}

The minimum supported version per language — prebuilt packages need only the
runtime; building a binding from source needs the extra toolchain noted below.

| Language    | Package                            | Minimum supported          |
| ----------- | ---------------------------------- | -------------------------- |
| **Rust**    | crates.io · `wickra`               | 1.86 (MSRV)                |
| **Python**  | PyPI · `wickra` (abi3 wheel)       | 3.9 (tested through 3.13)  |
| **Node.js** | npm · `wickra` (N-API 8)           | 22 (tested on 22 · 24 LTS) |
| **WASM**    | npm · `wickra-wasm`                | any modern JS engine       |
| **C**       | `wickra.h` + library               | C99 compiler               |
| **C++**     | `wickra.hpp` over the C ABI        | C++14 compiler             |
| **C#**      | NuGet · `Wickra`                   | .NET 8                     |
| **Go**      | module · `wickra-lib/wickra-go/v2` | Go 1.23 (cgo)              |
| **Java**    | Maven Central · `org.wickra:wickra`| Java 22 (FFM / Panama)     |
| **R**       | source package                     | R ≥ 4.1 (Rtools on Win.)   |

Go (cgo) and R need a C compiler; Java runs with `--enable-native-access`. Full
detail — runtime vs. build-from-source, per-language notes — is on the
[Requirements page](https://docs.wickra.org/Requirements) in the docs.

## Why streaming-first matters {#why}

A function over an array walks every historical bar again each time a new tick
arrives. With a 5 000-bar history that's 5 001 steps
instead of 1. Wickra holds the indicator state in a struct and advances it
by one update per tick — the cost stays flat as your history grows.

| RSI(14) from Python | Cost per tick (5 000-bar history) |
|---|---|
| Wickra, `update`                         | **0.068 µs** ⚡ |
| talipp, incremental                      | 1.11 µs (16× slower) |
| TA-Lib 0.6.8, `talib.RSI` called again   | 265 µs (3 900× slower at this size) |

The gap to the repeated call widens linearly with history length. TA-Lib has
had a streaming API of its own since its 0.8 line, which keeps state as well and
is not measured here; the [benchmark page](/benchmarks) has the full table.

### How the benchmark is measured {#methodology}

The per-tick numbers come from the same `compare_libraries` script the
[benchmark page](/benchmarks) runs: each library is handed an identical
generated price series, warmed up over 5 000 bars, and then timed advancing one
tick at a time. The Wickra figure is measured through the **Python binding**, so
the small PyO3 boundary cost is already included rather than hidden in the bare
Rust kernel. Reproduced on a Windows 11 / AMD Ryzen 9 9950X machine with Rust
1.92 in release profile — read the values as **relative speedups on identical
input**, not as an absolute performance contract, since CPU, memory clock, and
runtime versions all move the absolutes.

## The Wickra ecosystem {#ecosystem}

Wickra is the core of a family of twenty-three products, one repository each
under [wickra-lib](https://github.com/wickra-lib). Every one of them is a
Rust core with a CLI and the same ten-language binding surface as the core —
released to the same registries from one pipeline, and checked byte-for-byte
across all ten languages by a golden corpus in every repository. Each product
installs by its own name (`pip install wickra-<name>`, `npm install
wickra-<name>`, `cargo install wickra-<name>`, …) and has its own site.

### Data — market data in, market data replayed, market data synthesised

| Product | What it does |
|---|---|
| [**Exchange**](https://exchange.wickra.org) | One trading interface across the ten largest venues — spot, futures, private user-data streams, with paper and replay execution. |
| [**Synth**](https://synth.wickra.org) | Deterministic synthetic market microstructure — OHLCV, order book, trades and funding from a single seed. |
| [**Time Machine**](https://timemachine.wickra.org) | Scrub the whole market like a video: every symbol, full order book, rewound to any moment by deterministic re-fold. |
| [**Genome**](https://genome.wickra.org) | A vector database of the whole market — every asset a 495-dimensional live vector, for similarity search, clustering and anomaly detection. |
| [**Feature Store**](https://feature-store.wickra.org) | OHLCV and microstructure streams into ML-ready feature matrices over the 495 O(1) streaming indicators. |

### Research — backtest, screen, search, train

| Product | What it does |
|---|---|
| [**Backtest**](https://backtest.wickra.org) | Streaming-native, event-driven backtester where a backtest and a live run over the same JSON spec are byte-identical. |
| [**Screener**](https://screener.wickra.org) | Scan thousands of symbols in parallel against a JSON condition tree over 495 streaming indicators. |
| [**Darwin**](https://darwin.wickra.org) | Evolutionary strategy search at hundreds of thousands of backtests per second, mutating and crossing JSON specs across the 495-indicator space. |
| [**Gym**](https://gym.wickra.org) | A Gymnasium-compatible, microstructure-aware backtest environment with O(1) steps for deterministic RL rollouts. |
| [**Impact**](https://impact.wickra.org) | The backtester that knows you would have moved the market — agent-based fills on the real historical L2 order book. |

### Trust — prove, verify, benchmark and gate what a backtest claims

| Product | What it does |
|---|---|
| [**Verify**](https://verify.wickra.org) | Confirm or refute a claimed backtest report against its strategy and data, in ten languages. |
| [**Proof**](https://proof.wickra.org) | Proof-of-Backtest: a deterministic (spec, data) → report + blake3 hash, recomputable byte-for-byte in ten languages. |
| [**ZK**](https://zk.wickra.org) | Prove a backtest zero-knowledge — on-chain-verifiable performance without revealing the data or the strategy. |
| [**Strategy-CI**](https://strategy-ci.wickra.org) | Jest for trading strategies: golden-pin the report, catch regressions in CI, property-test against fuzzed data. |
| [**Benchmark**](https://benchmark.wickra.org) | A reproducible, golden-verified benchmark suite — recompute any (strategy, dataset, report) in ten languages and confirm it byte-for-byte. |

### Surface — what a trader looks at and talks to

| Product | What it does |
|---|---|
| [**Terminal**](https://terminal.wickra.org) | A streaming trading terminal with a native TUI and a Web renderer sharing one data-driven core. |
| [**X-Ray**](https://xray.wickra.org) | A free explorer for market microstructure — footprint, order-book heatmap, liquidation map, funding/OI divergence. |
| [**Radar**](https://radar.wickra.org) | Real-time derivatives signal scanner over a JSON RadarSpec — OI delta, funding flips, book imbalance, liquidations. |
| [**Copilot**](https://copilot.wickra.org) | A local market copilot grounded in real order-book, liquidation and funding microstructure — LLM-agnostic, offline-first. |
| [**Shazam**](https://shazam.wickra.org) | Match an asset's current microstructure fingerprint against its entire history — cosine, Euclidean or DTW similarity. |

### Edge — the core compiled for the browser, the binary, the chip

| Product | What it does |
|---|---|
| [**Compile**](https://compile.wickra.org) | Turn a strategy spec into a Rust project that is ready to build — for WebAssembly, as a native program, or as a `no_std` library. |
| [**Embed**](https://embed.wickra.org) | Allocation-free, `no_std` streaming indicators for bare-metal and HFT, byte-for-byte identical to the core. |
| [**Pico**](https://pico.wickra.org) | The O(1) indicator core running bare-metal on a $5 Raspberry Pi Pico — the LED blinks on the EMA cross. |

**Try it without installing anything:** all 515 indicators over a real Binance
feed at [live.wickra.org](https://live.wickra.org), the backtester compiled
to WebAssembly at [backtest-live.wickra.org](https://backtest-live.wickra.org),
and one strategy spec side by side in Python, Rust, JS and Go at
[playground.wickra.org](https://playground.wickra.org) — zero backend, all of
them.

## The full indicator catalogue {#catalogue}

515 indicators across twenty-four families. Every one is implemented once in Rust,
re-exported by every binding, and pinned by reference-value tests.

| Family | Examples |
|---|---|
| Moving Averages | SMA, EMA, WMA, DEMA, TEMA, HMA, KAMA, SMMA, TRIMA, ZLEMA, T3, VWMA |
| Momentum Oscillators | RSI (Wilder), Stochastic, CCI, ROC, Williams %R, MFI, AO, MOM, CMO, TSI, PMO, StochRSI, Ultimate Oscillator |
| Trend & Directional | MACD, ADX (+DI/-DI), Aroon, TRIX, Aroon Osc, Vortex, Mass Index, Choppiness Index, Vertical Horizontal Filter |
| Price Oscillators | PPO, DPO, Coppock, Accelerator, Balance of Power |
| Volatility & Bands | ATR, Bollinger Bands, Keltner, Donchian, NATR, StdDev, Ulcer Index, Historical Volatility, BB Width, %B, True Range, Chaikin Volatility |
| Trailing Stops | Parabolic SAR, SuperTrend, Chandelier Exit, Chande Kroll Stop, ATR Trailing Stop |
| Volume | OBV, VWAP (cumulative + rolling), ADL, VPT, CMF, Chaikin Osc, Force Index, Ease of Movement |
| Price Statistics | Typical Price, Median Price, Weighted Close, Linear Regression, LR Slope, Z-Score, LR Angle |

[See the full per-indicator deep-dives in the docs →](https://docs.wickra.org/Indicators-Overview)

## Frequently asked {#faq}

### Does installing Wickra need a compiler or NumPy?

No. Python, Node.js, Rust, WASM, C#, Java and C ship prebuilt — `pip install
wickra` works on Windows without a C toolchain and pulls no third-party
package, not even NumPy. Go (cgo) and R build against a C compiler.

### Do batch and streaming give the same numbers?

Yes. Feeding prices one by one or handing over the whole series gives the same
values, the same warmup and the same NaN profile; reference-value tests pin it.

### Do all the languages compute the same values?

Yes, because there is one implementation, in Rust, which every language calls.
For the 53 indicators that take a logarithm, a sine or an exponential, the last
bit can depend on the platform's math library; CI therefore compares each
language with the Rust core to a tolerance, given in the
[docs FAQ](https://docs.wickra.org/FAQ#do-all-the-language-bindings-compute-the-same-values).

### How do I move over from TA-Lib?

The [TA-Lib migration guide](https://docs.wickra.org/TA-Lib-Migration) maps
TA-Lib's function names and arguments to Wickra's indicators.

### Is Wickra a trading system?

No. It is an indicator library: its values are deterministic transforms of the
input data, not financial advice, and any live use is at your own risk.

## Support and maintainers {#support}

Wickra is maintained by [kingchenc](https://github.com/kingchenc) and developed
in the open at [wickra-lib](https://github.com/wickra-lib). Questions, bugs and
feature requests go to the
[issue tracker](https://github.com/wickra-lib/wickra/issues); security problems
are reported privately as described on the [security page](/security). Every
release is tagged and published by CI from the same pipeline to crates.io, PyPI,
npm, NuGet, Maven Central, the Go module proxy and r-universe, with its changes
in the [changelog](https://github.com/wickra-lib/wickra/blob/main/CHANGELOG.md).
The code is dual-licensed under MIT or Apache-2.0. More on the project and the
choices behind it on the [about page](/about).

</div>
