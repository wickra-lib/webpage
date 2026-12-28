---
title: "Wickra for Go — technical indicators via cgo"
titleTemplate: false
description: "Wickra for Go: go get the cgo module — 515 indicators with New/Update/Batch/Reset/Close, batch and streaming, (value, ok) multi-output."
---

# Go

> **Verified against the Rust reference.** `go test` runs
> [`golden_all_test.go`](https://github.com/wickra-lib/wickra/blob/main/bindings/go/golden_all_test.go):
> all 515 types, once tick by tick and once through `Batch`, against the CSV files the Rust
> core wrote. 462 of them must agree to `1e-12`, the 53 that call the C math library to `1e-6`
> ([why two bounds](https://docs.wickra.org/FAQ#do-all-the-language-bindings-compute-the-same-values)).

The Go binding is a cgo shim on the C ABI hub. It links the prebuilt Wickra
C ABI library and exposes all 515 indicators as idiomatic Go types.

```bash
go get github.com/wickra-lib/wickra-go/v2
```

- **Distribution:** standalone Go module (`github.com/wickra-lib/wickra-go/v2`) with
  the prebuilt native libraries committed per platform, so `go get` builds with
  no extra steps.
- **Built on:** the [C ABI hub](/api/c) via cgo, with wrappers generated from
  `wickra.h`.
- **Memory model:** opaque handles freed by `Close()`, with a
  `runtime.SetFinalizer` backstop; `defer x.Close()` for prompt cleanup.

## The type shape

Every indicator is a type with `Update` / `Batch` / `WarmupPeriod` / `IsReady` /
`Reset` / `Close`. Use `defer x.Close()` so the native handle is freed promptly.

```go
import wickra "github.com/wickra-lib/wickra-go/v2"

sma, err := wickra.NewSma(14) // ErrInvalidParams on invalid params
if err != nil {
	panic(err)
}
defer sma.Close()

w := sma.WarmupPeriod() // updates until ready: 14
v := sma.Update(42.0)   // NaN while warming up
ready := sma.IsReady()  // false until warmed up
sma.Reset()
```

Bar builders are the exception: `RenkoBars.Update` returns a `[]RenkoBrick` with
as many bricks as the candle closed, often none. With nothing to warm up, they
carry neither `WarmupPeriod` nor `IsReady`.

## Streaming

```go
rsi, _ := wickra.NewRsi(14)
defer rsi.Close()
for _, price := range feed {
	v := rsi.Update(price)
	if !math.IsNaN(v) && v > 70.0 {
		fmt.Printf("overbought %.2f\n", v)
	}
}
```

## Batch (one call over a whole series)

```go
ema, _ := wickra.NewEma(20)
defer ema.Close()
values := ema.Batch(prices) // NaN at warmup positions
```

## Multi-output indicators

Indicators with several outputs return a value plus a `bool` — `false` while
warming up:

```go
macd, _ := wickra.NewMacdIndicator(12, 26, 9)
defer macd.Close()
for _, price := range feed {
	if m, ok := macd.Update(price); ok {
		fmt.Printf("macd=%.4f signal=%.4f hist=%.4f\n", m.Macd, m.Signal, m.Histogram)
	}
}
```

## Indicators over candles

There is no candle struct in the package: the five prices and volumes are
`float64` arguments, the timestamp an `int64`. The repository's
[Go backtest](https://github.com/wickra-lib/wickra/blob/main/examples/go/backtest/main.go)
feeds an ATR from its own `Bar` type:

```go
atr, _ := wickra.NewAtr(14)
defer atr.Close()
for _, b := range bars {
	lastAtr = atr.Update(b.Open, b.High, b.Low, b.Close, b.Volume, b.Timestamp)
}
```

## More

- [Quickstart: Go (docs)](https://docs.wickra.org/Quickstart-Go)
- [Examples](https://github.com/wickra-lib/wickra/tree/main/examples/go)
- [Benchmarks](/benchmarks)
