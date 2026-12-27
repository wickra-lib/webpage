---
title: "Wickra for Node.js — streaming technical indicators"
titleTemplate: false
description: "Wickra for Node.js: npm install wickra — 515 technical indicators as native N-API modules, ESM imports, streaming and batch over Float64Array."
---

# Node

> **Verified against the Rust reference.**
> [`golden.test.js`](https://github.com/wickra-lib/wickra/blob/main/bindings/node/__tests__/golden.test.js)
> constructs all 515 classes of the addon from a manifest, feeds them the shared input series
> under `node --test`, and checks every returned number, object field and bar against the Rust
> core's output ([how closely](https://docs.wickra.org/FAQ#do-all-the-language-bindings-compute-the-same-values)).

```bash
npm install wickra
```

The package ships native bindings (built with napi-rs) and pulls in
the right platform subpackage automatically — no `node-gyp`, no
post-install build step.

- **Latest:** [`wickra 2.2.1`](https://www.npmjs.com/package/wickra)
- **Supported Node:** 22 or newer (CI runs 22 and 24), on Linux (glibc),
  macOS and Windows, x64 and arm64 each.

## Streaming

```javascript
import { RSI } from 'wickra'

const rsi = new RSI(14)
for (const price of liveFeed) {
  const v = rsi.update(price)
  if (v != null && v > 70) console.log('overbought', v)
}
```

## Batch (one call over a whole series)

```javascript
import { EMA } from 'wickra'

const ema = new EMA(20)
const out = ema.batch(prices)        // number[], NaN during warmup
```

## Multi-output indicators

```javascript
import { MACD, BollingerBands } from 'wickra'

const macd = new MACD(12, 26, 9)
const out = macd.update(price)
// → { macd, signal, histogram } or null

const bb = new BollingerBands(20, 2.0)
const band = bb.update(price)
// → { upper, middle, lower, stddev } or null
```

## Live Binance example

[`examples/node/live_binance.js`](https://github.com/wickra-lib/wickra/blob/main/examples/node/live_binance.js)
runs RSI, MACD and Bollinger Bands on Binance's public kline feed through the
addon's own `BinanceFeed`, without a WebSocket package. From a checkout with the
binding built:

```bash
cd examples/node
node live_binance.js --symbol BTCUSDT --interval 1m
```

## More

- [Quickstart-Node (docs)](https://docs.wickra.org/Quickstart-Node)
- [Cookbook](https://docs.wickra.org/Cookbook)
- [Benchmarks](/benchmarks)
