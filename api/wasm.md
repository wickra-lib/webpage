---
title: "Wickra for WebAssembly — technical indicators in the browser"
titleTemplate: false
description: "wickra-wasm: 515 streaming technical indicators compiled to WebAssembly — npm install, await init(), RSI/MACD/Bollinger in the browser with no server."
---

# WASM (browser, bundler, Node)

> **Verified against the Rust reference.** Every one of Wickra's 515 indicators is replayed through all 10 languages and checked bit-for-bit against the Rust core's golden fixtures in CI — the math here is provably identical to every other binding ([how](https://docs.wickra.org/FAQ#do-all-the-language-bindings-compute-the-same-values)).

```bash
npm install wickra-wasm
```

The `wickra-wasm` bundle is the same Rust kernel compiled to
WebAssembly via `wasm-bindgen`. It runs in the browser (any modern
one), in bundlers (Vite / webpack / esbuild), and in Node 22+.

- **Latest:** [`wickra-wasm 2.2.1`](https://www.npmjs.com/package/wickra-wasm)
- **Bundle size:** ~80 KB gzipped (JS loader + `.wasm`)
- **Try it live:** [Demo page](/demo)

## Initialise the module once

```javascript
import init, { RSI, EMA, MACD, BollingerBands, version } from 'wickra-wasm'

await init()                          // fetches the .wasm binary
console.log('wickra-wasm v' + version())
```

The default export is an async `init()` function. In Vite and other
modern bundlers it resolves the WASM URL for you; in a plain
`<script type="module">` setup you can pass an explicit URL to
`init(url)`.

## Streaming RSI in the browser

```javascript
const rsi = new RSI(14)
for (const price of liveFeed) {
  const v = rsi.update(price)         // null during warmup
  if (v != null && v > 70) console.log('overbought', v)
}
```

## Multi-output indicators

```javascript
const macd = new MACD(12, 26, 9)
const out = macd.update(price)
// → { macd, signal, histogram } or null

const bb = new BollingerBands(20, 2.0)
const band = bb.update(price)
// → { upper, middle, lower, stddev } or null
```

## Batch (`Float64Array`)

Every indicator class exposes `batch(prices)` returning a typed array.
For multi-output indicators it is a flat array — e.g. MACD returns
`[macd0, sig0, hist0, macd1, sig1, hist1, ...]` of length `3 * n`.

```javascript
const macd = new MACD(12, 26, 9)
const flat = macd.batch(prices)
// access column i with flat[3 * tick + i]
```

## Candle-input indicators

Indicators that read a bar take its fields as arguments — ATR, for example,
the high, low and close, as the repository's
[backtest example](https://github.com/wickra-lib/wickra/blob/main/examples/wasm/backtest.html) feeds it:

```javascript
const atr = new ATR(14)
for (let i = 0; i < closes.length; i++) {
  const v = atr.update(highs[i], lows[i], closes[i])   // null during warmup
}
```

## Caller buffers and the fast batch

The single-output indicators (and MACD, Bollinger Bands, ATR, the Chaikin
oscillator and Pearson correlation) add three methods to `batch`:

```javascript
const out = new Float64Array(prices.length)
new SMA(20).batchInto(prices, out)            // batch() into a reused buffer
const fast = new EMA(20).batchFast(prices)    // the opt-in fast batch
new EMA(20).batchFastInto(prices, out)
```

`batchFast` runs a kernel where the indicator has one (moving averages, RSI,
ATR, MACD, Bollinger and more). It reassociates the arithmetic, so each value
agrees with `batch` to within a few units in the last place rather than bit for
bit; NaN placement and length are identical. MACD and Bollinger Bands write flat
rows (`n * 3` and `n * 4` values), and a buffer of the wrong length is refused
before anything is consumed.

## Types at the boundary

| JavaScript | What it carries |
|---|---|
| `number` or `null` from `update` | one value; `null` while the indicator warms up |
| object or `null` from a multi-output `update` | named fields in camelCase (`{ macd, signal, histogram }`) |
| `Float64Array` from `batch` | one value per input, `NaN` at the warmup positions |
| flat `Float64Array` from a multi-output `batch` | the fields row by row, `k * n` values |
| thrown `Error` | an invalid parameter, such as a zero period |

## Runnable browser examples

The repository's [`examples/wasm/`](https://github.com/wickra-lib/wickra/tree/main/examples/wasm)
are plain HTML pages: a streaming dashboard, a backtest over OHLCV, multi-timeframe
resampling, a panel of assets across Web Workers, three strategies (RSI mean
reversion, MACD + ADX, Bollinger squeeze) and a live Binance feed.

## Building from source

If you want to ship a custom build (e.g. with `--features panic-hook`
enabled, or scoped to fewer indicators):

```bash
wasm-pack build bindings/wasm --target web --release --features panic-hook
```

The resulting `pkg/` directory is publishable to npm or vendored
into your app directly.

## More

- [Quickstart-WASM (docs)](https://docs.wickra.org/Quickstart-WASM)
- [Live demo source](https://github.com/wickra-lib/webpage/blob/main/.vitepress/components/WasmDemo.vue)
- [Bundle structure](https://www.npmjs.com/package/wickra-wasm)
