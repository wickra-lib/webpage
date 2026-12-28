---
title: "Wickra for C# and .NET — streaming technical indicators"
titleTemplate: false
description: "Wickra for C#: dotnet add package Wickra — 515 indicators as IDisposable classes, batch and streaming, record-struct multi-output over the C ABI."
---

# C#

> **Verified against the Rust reference.** The xUnit class
> [`GoldenAllTests`](https://github.com/wickra-lib/wickra/blob/main/bindings/csharp/Wickra.Tests/GoldenAllTests.g.cs)
> holds three facts per indicator: `Update` and `Batch` each match the values recorded from
> the Rust core, and after `Reset` the same series gives the same doubles again
> ([tolerances](https://docs.wickra.org/FAQ#do-all-the-language-bindings-compute-the-same-values)).

The C# binding is the first language shim on the C ABI hub. It ships on
NuGet as `Wickra` with the native library prebuilt for every supported platform;
there is nothing to compile.

```bash
dotnet add package Wickra
```

- **Distribution:** NuGet (`Wickra`), native libraries bundled per RID
  (win/linux/osx × x64/arm64).
- **Built on:** the [C ABI hub](/api/c) via `[LibraryImport]` source-generated
  P/Invoke, generated from `wickra.h`.
- **Memory model:** opaque handles wrapped in a `SafeHandle`; `using` for
  deterministic cleanup, with a finalizer as the safety net.

## The class shape

Every indicator is an `IDisposable` class with `Update` / `Batch` /
`WarmupPeriod` / `IsReady` / `Reset`. Prefer `using` so the native handle is
freed deterministically.

```csharp
using Wickra;

using var sma = new Sma(14);     // throws ArgumentException on invalid params
int w = sma.WarmupPeriod();      // updates until ready: 14
double v = sma.Update(42.0);     // NaN while warming up
bool ready = sma.IsReady();      // false until warmed up
sma.Reset();
// freed at the end of the using scope
```

`RenkoBars`, `KagiBars` and the other bar builders answer with an array —
`RenkoBrick[]` for a Renko chart, empty while no brick closes — so
`WarmupPeriod` and `IsReady` do not exist on them.

## Streaming

```csharp
using var rsi = new Rsi(14);
foreach (var price in feed)
{
    var v = rsi.Update(price);
    if (double.IsFinite(v) && v > 70.0)
    {
        Console.WriteLine($"overbought {v:F2}");
    }
}
```

## Batch (one call over a whole series)

```csharp
using var ema = new Ema(20);
double[] values = ema.Batch(prices); // NaN at warmup positions
```

## Multi-output indicators

Indicators with several outputs return a nullable `record struct` — `null` while
warming up:

```csharp
using var macd = new MacdIndicator(12, 26, 9);
foreach (var price in feed)
{
    if (macd.Update(price) is { } m)
    {
        Console.WriteLine($"macd={m.Macd:F4} signal={m.Signal:F4} hist={m.Histogram:F4}");
    }
}
```

## Indicators over candles

From the repository's [`backtest/Program.cs`](https://github.com/wickra-lib/wickra/blob/main/examples/csharp/backtest/Program.cs),
whose `Bar` holds one CSV row; the timestamp is a `long`:

```csharp
using var atr = new Atr(14);
foreach (var b in bars)
{
    lastAtr = atr.Update(b.Open, b.High, b.Low, b.Close, b.Volume, b.Timestamp);
}
```

## More

- [Quickstart: C# (docs)](https://docs.wickra.org/Quickstart-CSharp)
- [Examples](https://github.com/wickra-lib/wickra/tree/main/examples/csharp)
- [Benchmarks](/benchmarks)
