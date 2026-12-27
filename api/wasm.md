---
title: "Wickra for WebAssembly — technical indicators in the browser"
titleTemplate: false
description: "wickra-wasm: 515 streaming technical indicators compiled to WebAssembly — npm install, import, RSI/MACD/Bollinger in the browser with no server."
---

# WASM (browser, bundler, Node)

> **Verified against the Rust reference.** CI compiles the crate with `wasm-pack`, loads the
> `.wasm` under Node and lets
> [`golden.test.js`](https://github.com/wickra-lib/wickra/blob/main/bindings/wasm/tests/golden.test.js)
> drive its 515 classes against the Rust core's recorded output
> ([tolerances](https://docs.wickra.org/FAQ#do-all-the-language-bindings-compute-the-same-values)).

```bash
npm install wickra-wasm
```

The `wickra-wasm` bundle is the same Rust kernel compiled to
WebAssembly via `wasm-bindgen`, for any modern browser. The npm package is
wasm-pack's `bundler` build: its entry module imports the `.wasm` file directly,
so it needs a bundler that resolves such imports.

- **Latest:** [`wickra-wasm 2.2.1`](https://www.npmjs.com/package/wickra-wasm)
- **Size:** the `.wasm` with all 515 indicators is 2.0 MB, about 450 KB gzipped
- **Try it live:** [Demo page](/demo)

## Import it from a bundler

```javascript
import { RSI, version } from 'wickra-wasm'

console.log('wickra-wasm v' + version())
const rsi = new RSI(14)
```

In Vite that takes `vite-plugin-wasm`, in webpack 5 the `asyncWebAssembly`
experiment. There is no `init()` to call.

## Without a bundler

Build the `web` target from the repository (see
[Building from source](#building-from-source)). Its module has a default export
that fetches the binary and is awaited once:

```html
<script type="module">
  import init, { RSI } from './pkg/wickra_wasm.js'
  await init()
  const rsi = new RSI(14)
</script>
```

## Streaming RSI in the browser

```javascript
const rsi = new RSI(14)
for (const price of liveFeed) {
  const v = rsi.update(price)         // undefined during warmup
  if (v !== undefined && v > 70) console.log('overbought', v)
}
```

## Multi-output indicators

```javascript
const macd = new MACD(12, 26, 9)
const out = macd.update(price)
// → { macd, signal, histogram } or undefined

const bb = new BollingerBands(20, 2.0)
const band = bb.update(price)
// → { upper, middle, lower, stddev } or undefined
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
  const v = atr.update(highs[i], lows[i], closes[i])   // undefined during warmup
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
| `number` or `undefined` from `update` | one value; `undefined` while the indicator warms up |
| object or `undefined` from a multi-output `update` | named fields in camelCase (`{ macd, signal, histogram }`) |
| `Float64Array` from `batch` | one value per input, `NaN` at the warmup positions |
| flat `Float64Array` from a multi-output `batch` | the fields row by row, `k * n` values |
| thrown `Error` | an invalid parameter, such as a zero period |

## Runnable browser examples

The repository's [`examples/wasm/`](https://github.com/wickra-lib/wickra/tree/main/examples/wasm)
are plain HTML pages: a streaming dashboard, a backtest over OHLCV, multi-timeframe
resampling, a panel of assets across Web Workers, three strategies (RSI mean
reversion, MACD + ADX, Bollinger squeeze) and a live Binance feed.

## Building from source

From a checkout of the core, with `wasm-pack` and the `wasm32-unknown-unknown`
target installed:

```bash
wasm-pack build bindings/wasm --target web --release --features panic-hook
```

`bindings/wasm/pkg/` then holds the module, the binary and its TypeScript
types, ready to be served as static files. `--target bundler` gives what npm
ships, `--target nodejs` a CommonJS module for Node.

## More

- [Quickstart-WASM (docs)](https://docs.wickra.org/Quickstart-WASM)
- [Live demo source](https://github.com/wickra-lib/webpage/blob/main/.vitepress/components/WasmDemo.vue)
- [Bundle structure](https://www.npmjs.com/package/wickra-wasm)
