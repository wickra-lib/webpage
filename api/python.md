---
title: "Wickra for Python — technical indicators, TA-Lib alternative"
titleTemplate: false
description: "Wickra for Python: pip install wickra — 515 technical indicators as abi3 wheels, streaming and batch without NumPy or a C toolchain, TA-Lib names mapped."
---

# Python

> **Verified against the Rust reference.** Five pytest modules replay the Rust core's fixtures
> through the wheel, split by what an indicator returns: `test_golden_scalar.py` alone covers
> 358 of the 515, the others take the multi-output, profile, bar-builder and order-flow
> families. All values are compared to a relative tolerance
> ([which one](https://docs.wickra.org/FAQ#do-all-the-language-bindings-compute-the-same-values)).

```bash
pip install wickra
```

**Zero third-party dependencies** — `pip install wickra` pulls nothing else,
not even NumPy. No system dependencies, no C toolchain. The Rust core ships as one
pre-built `abi3` wheel per platform, for every CPython from 3.9: Linux (glibc and
musl), macOS and Windows, x86_64 and arm64 each. NumPy is an optional
extra (`pip install wickra[numpy]`) for zero-copy interop.

- **Latest:** [`wickra 2.2.1`](https://pypi.org/project/wickra/)
- **Supported Python:** 3.9 and newer; CI tests 3.9, 3.11, 3.12 and 3.13

## Batch — TA-Lib-style over a series

```python
import wickra as ta                     # zero third-party deps — not even NumPy

prices = [100.0 + i * 0.1 for i in range(1000)]   # a list, array.array or NumPy all work
rsi = ta.RSI(14)
values = rsi.batch(prices)              # array.array('d'), NaN during warmup
                                        # np.asarray(values) wraps it zero-copy if you use NumPy
```

## Streaming — tick-by-tick

```python
import wickra as ta

rsi = ta.RSI(14)
for price in live_feed:
    v = rsi.update(price)               # O(1)
    if v is not None and v > 70:
        print("overbought", v)
```

## Multi-output indicators (MACD, Bollinger …)

```python
import wickra as ta

macd = ta.MACD(12, 26, 9)
for price in live_feed:
    out = macd.update(price)            # tuple or None
    if out is not None:
        line, signal, histogram = out
        print(line, signal, histogram)

bb = ta.BollingerBands(20, 2.0)
out = bb.update(price)                  # (upper, middle, lower, stddev) or None
```

## Candle-input indicators

`ATR`, `Stochastic`, and the volume-aware family take one whole bar, as a
6-tuple or a dict:

```python
import wickra as ta

atr = ta.ATR(14)
for o, h, l, c, v, ts in candles:
    value = atr.update((o, h, l, c, v, ts))
    if value is not None:
        print(value)

atr.update({"open": 100.0, "high": 102.0, "low": 99.0, "close": 101.0, "volume": 5.0})
```

In a dict only `timestamp` may be left out; any other missing key raises
`ValueError`. `batch` takes the columns an indicator needs instead, as the
[indicator pages (docs)](https://docs.wickra.org/Indicators-Overview) show.

## Live trading example

The repo ships a runnable example at
[`examples/python/live_binance.py`](https://github.com/wickra-lib/wickra/blob/main/examples/python/live_binance.py)
that streams a Binance Spot kline feed through the **native** `wickra.BinanceFeed`
— no third-party WebSocket client. A `wickra.fetch_binance_klines` example pulls
historical candles over the native REST fetcher the same way.

## More

- [Quickstart-Python (docs)](https://docs.wickra.org/Quickstart-Python)
- [Warmup-Periods](https://docs.wickra.org/Warmup-Periods) —
  how many bars before each indicator emits a non-None value
- [Benchmarks](/benchmarks)
