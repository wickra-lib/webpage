---
title: "Wickra for Java — streaming technical indicators on the JVM"
titleTemplate: false
description: "Wickra for Java: 515 technical indicators from Maven Central (org.wickra:wickra) over the FFM API — streaming and batch, no JNI, nothing to compile."
---

# Java

> **Verified against the Rust reference.** JUnit's
> [`GoldenAllTest`](https://github.com/wickra-lib/wickra/blob/main/bindings/java/src/test/java/org/wickra/GoldenAllTest.java)
> builds a dynamic test per indicator from the recorded output of the Rust core, for `update`
> and for `batch`, and replays each series after `reset()` — that second run has to repeat the
> first one exactly ([tolerances](https://docs.wickra.org/FAQ#do-all-the-language-bindings-compute-the-same-values)).

The Java binding is a language shim on the C ABI hub built on the Java
Foreign Function & Memory API (Panama). It ships on Maven Central as
`org.wickra:wickra` with the native library prebuilt for every supported
platform; there is nothing to compile.

```xml
<dependency>
  <groupId>org.wickra</groupId>
  <artifactId>wickra</artifactId>
  <version>2.2.2</version>
</dependency>
```

Gradle (Kotlin DSL):

```kotlin
implementation("org.wickra:wickra:2.2.2")
```

- **Distribution:** Maven Central (`org.wickra:wickra`), native libraries bundled
  per platform (win/linux/osx × x64/arm64).
- **Requirements:** Java 22+ (the FFM API is final since Java 22). Run with
  `--enable-native-access=ALL-UNNAMED`.
- **Built on:** the [C ABI hub](/api/c) via the Java FFM API (`java.lang.foreign`),
  generated from `wickra.h` — not JNI, not jextract.
- **Memory model:** opaque handles are `MemorySegment`s freed by a
  `java.lang.ref.Cleaner`; try-with-resources for deterministic cleanup.

## The class shape

Every indicator is an `AutoCloseable` class with `update` / `batch` /
`warmupPeriod` / `isReady` / `reset`. Prefer try-with-resources so the native
handle is freed deterministically.

```java
import org.wickra.Sma;

try (Sma sma = new Sma(14)) {      // throws IllegalArgumentException on invalid params
    int w = sma.warmupPeriod();    // updates until ready: 14
    double v = sma.update(42.0);   // NaN while warming up
    boolean ready = sma.isReady(); // false until warmed up
    sma.reset();
} // freed at the end of the try-with-resources scope
```

A `RenkoBars` or `KagiBars` is `AutoCloseable` too, but its `update` hands back
the bars that candle completed, as a `RenkoBrick[]` or `KagiBar[]` of any
length from zero. `warmupPeriod` and `isReady` are left out there.

## Streaming

```java
try (Rsi rsi = new Rsi(14)) {
    for (double price : feed) {
        double v = rsi.update(price);
        if (Double.isFinite(v) && v > 70.0) {
            System.out.printf("overbought %.2f%n", v);
        }
    }
}
```

## Batch (one call over a whole series)

```java
try (Ema ema = new Ema(20)) {
    double[] values = ema.batch(prices); // NaN at warmup positions
}
```

## Multi-output indicators

Indicators with several outputs return a `record` — `null` while warming up:

```java
try (MacdIndicator macd = new MacdIndicator(12, 26, 9)) {
    for (double price : feed) {
        MacdOutput m = macd.update(price);
        if (m != null) {
            System.out.printf("macd=%.4f signal=%.4f hist=%.4f%n",
                m.macd(), m.signal(), m.histogram());
        }
    }
}
```

## A complete program

A basket of indicators over an OHLCV series — the `Backtest` class from the
repository's [Java examples](https://github.com/wickra-lib/wickra/tree/main/examples/java),
where `Bar` is a small record of `timestamp, open, high, low, close, volume`:

```java
import org.wickra.Atr;
import org.wickra.Ema;
import org.wickra.Rsi;
import org.wickra.Sma;

try (Sma sma = new Sma(20);
     Ema ema = new Ema(50);
     Rsi rsi = new Rsi(14);
     Atr atr = new Atr(14)) {

    double lastSma = 0, lastEma = 0, lastRsi = 0, lastAtr = 0;
    int oversold = 0;
    for (Bar b : bars) {
        lastSma = sma.update(b.close());
        lastEma = ema.update(b.close());
        lastRsi = rsi.update(b.close());
        lastAtr = atr.update(b.open(), b.high(), b.low(), b.close(), b.volume(), b.timestamp());
        if (Double.isFinite(lastRsi) && lastRsi < 30.0) {
            oversold++;
        }
    }
    System.out.printf("SMA(20) %.4f  EMA(50) %.4f  RSI(14) %.4f (%d oversold bars)  ATR(14) %.4f%n",
        lastSma, lastEma, lastRsi, oversold, lastAtr);
}
```

Run it with the native-access flag the FFM API asks for:

```bash
java --enable-native-access=ALL-UNNAMED -cp "app.jar:libs/*" Backtest
```

## Types at the boundary

| Java | What it carries |
|---|---|
| `double` from `update` | one value; `NaN` while the indicator warms up |
| `double[]` from `batch` | one value per input, `NaN` at the warmup positions |
| `record` (e.g. `MacdOutput`) | a multi-output reading; `null` while warming up |
| `double[]` from a multi-output `batchInto` | the record's components flat, one row per input |
| `MemorySegment` | caller-owned native memory for the zero-copy forms |
| `IllegalArgumentException` | an invalid parameter, such as a zero period |

## Caller buffers, zero copy and the fast batch

Every single-output `batch` has a `batchInto` form that writes into a caller
array, and one over caller-owned native memory: the `MemorySegment`s go straight
to the C ABI without a copy.

```java
double[] out = new double[prices.length];
try (Sma exact = new Sma(20)) {
    exact.batchInto(prices, out);      // the same bits as new Sma(20).batch(prices)
}

try (Ema fast = new Ema(20); Arena arena = Arena.ofConfined()) {
    MemorySegment in = arena.allocateFrom(ValueLayout.JAVA_DOUBLE, prices);
    MemorySegment values = arena.allocate(ValueLayout.JAVA_DOUBLE, prices.length);
    fast.batchFastInto(in, values);    // zero-copy; or: double[] v = fast.batchFast(prices);
}
```

`batchFast` runs a SIMD kernel where the indicator has one (moving averages,
RSI, ATR, MACD, Bollinger and more). It reassociates the arithmetic, so each
value agrees with `batch` to within a few units in the last place rather than
bit for bit; NaN placement and length are identical. Where there is no kernel,
`batchFast` is `batch` exactly.

## More

- [Quickstart: Java (docs)](https://docs.wickra.org/Quickstart-Java)
- [org.wickra:wickra on Maven Central](https://central.sonatype.com/artifact/org.wickra/wickra)
- [Java examples](https://github.com/wickra-lib/wickra/tree/main/examples/java) — streaming,
  multi-timeframe, parallel assets, three strategies, a live Binance feed
- [Benchmarks](/benchmarks)
