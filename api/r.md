---
title: "Wickra for R — streaming technical indicators package"
titleTemplate: false
description: Wickra in R — install the .Call binding, indicator constructors with update/batch/reset, batch + streaming, and named-vector multi-output over the C ABI.
---

# R

> **Verified against the Rust reference.** testthat runs
> [`test-golden-all.R`](https://github.com/wickra-lib/wickra/blob/main/bindings/r/tests/testthat/test-golden-all.R)
> over every constructor. R reads the input decimals with its own parser, a last bit apart
> from Rust's on arm64, so four indicators that subtract nearly equal numbers (`Adl`,
> `ChaikinOscillator`, `EffectiveSpread`, `IntradayIntensity`) are held to `1e-9` here; the
> [general tolerances](https://docs.wickra.org/FAQ#do-all-the-language-bindings-compute-the-same-values)
> cover the rest.

The R binding is a `.Call` shim on the C ABI hub (not extendr). It compiles a
thin C glue layer against the prebuilt Wickra C ABI library and exposes all 515
indicators as constructors.

```r
install.packages("wickra", repos = "https://wickra-lib.r-universe.dev")
```

- **Distribution:** R package on r-universe. Its `configure` script downloads the
  release's C ABI library for the platform and bundles it into the installed
  package; the glue needs a C compiler (Rtools on Windows).
- **Built on:** the [C ABI hub](/api/c) through R's native `.Call` interface, with
  C glue + R wrappers generated from `wickra.h`.
- **Memory model:** the handle is an R external pointer freed by a registered
  finalizer, so it is released automatically on garbage collection.

## The object shape

Every indicator is a constructor returning a `wickra_indicator` object with
generic `update` / `batch` / `warmup_period` / `is_ready` / `reset` methods.

```r
library(wickra)

sma <- Sma(14)             # errors on invalid params
w <- warmup_period(sma)    # updates until ready: 14
v <- update(sma, 42)       # NaN while warming up
ready <- is_ready(sma)     # FALSE until warmed up
reset(sma)
```

The alt-chart bar builders (`RenkoBars()`, `KagiBars()`, …) have no
`warmup_period()` / `is_ready()` — a candle can complete 0..n bars, so they have
no warmup.

## Streaming

```r
rsi <- Rsi(14)
for (price in feed) {
  v <- update(rsi, price)
  if (!is.na(v) && v > 70) message(sprintf("overbought %.2f", v))
}
```

## Batch (one call over a whole series)

```r
ema <- Ema(20)
values <- batch(ema, prices) # NaN at warmup positions
```

## Multi-output indicators

Indicators with several outputs return a named numeric vector — `NA` while
warming up:

```r
macd <- MacdIndicator(12, 26, 9)
for (price in feed) {
  m <- update(macd, price)
  if (!is.na(m[["macd"]])) {
    cat(sprintf("macd=%.4f signal=%.4f hist=%.4f\n",
                m[["macd"]], m[["signal"]], m[["histogram"]]))
  }
}
```

## Indicators over candles

`update` takes the bar's columns one after the other, as
[`examples/r/backtest.R`](https://github.com/wickra-lib/wickra/blob/main/examples/r/backtest.R)
does with the rows of a data frame:

```r
atr <- Atr(14)
for (i in seq_len(nrow(bars))) {
  b <- bars[i, ]
  last_atr <- update(atr, b$open, b$high, b$low, b$close, b$volume, b$timestamp)
}
```

## More

- [Quickstart: R (docs)](https://docs.wickra.org/Quickstart-R)
- [Examples](https://github.com/wickra-lib/wickra/tree/main/examples/r)
- [Benchmarks](/benchmarks)
