# Live TN10 v2.3.0 Covenant Latency Under Combined Burst + Sustained Saturation (20 Dec 2026)

This is not a neuron clock and it does not arm a storm. Hosts are not named. Not Kaspa Dollar.
**Setup:** Local Testnet-10 `rusty-kaspa` **v2.3.0** wRPC node on Windows 11 Pro (synced, UTXO-indexed). Contracts (`vault.sil` `12,493 B`, `peg.sil` `9,369 B`, `promise-pass.sil` `669 B`) were freshly compiled with `silverc` on Linux against fresh ephemeral keys and executed locally against the Windows `v2.3.0` node during an active `80 KB` burst wave (`1,299 × 80 KB` = `101.48 MB`, `0` errors, peak normal `150.16` / priority `198.80`) following a 5-minute sustained `64 KB` saturation run (`554.13 MB`, peak normal `173.72` / priority `312.36`).
**Counter:** Our local TN10 v2.3.0 wRPC node. Not Pulse's count.
**Evidence:** **A** for all live v2.3.0 covenant confirmations below. **C** for oracle-signed mint/redeem paths or mainnet.

## Head-to-Head Confirmation Latency (`1×` Baseline vs `squarePlan` Bump 2)

| Contract | Script Size | Step | `1×` Baseline | `squarePlan` (Bump 2) | Speedup |
| --- | ---: | --- | ---: | ---: | ---: |
| `vault.sil` | `12,493 B` | `genesis` | `7,178 ms` | `595 ms` | **`12.1×`** |
| `vault.sil` | `12,493 B` | `seal()` (`cb=20`) | `2,423 ms` | `370 ms` | **`6.5×`** |
| `vault.sil` | `12,493 B` | `deposit()` (`cb=20`) | `544 ms` | `154 ms` | **`3.5×`** |
| `vault.sil` | `12,493 B` | **Total lifecycle** | **`10,145 ms`** | **`1,119 ms`** | **`9.1×`** |
| `peg.sil` | `9,369 B` | `genesis` | `616 ms` | `631 ms` | `1.0×` |
| `peg.sil` | `9,369 B` | `seal()` (`cb=20`) | `1,516 ms` | `1,092 ms` | `1.4×` |
| `peg.sil` | `9,369 B` | `withdraw()` (`cb=20`) | **`37,381 ms`** | **`643 ms`** | **`58.1×`** |
| `peg.sil` | `9,369 B` | **Total lifecycle** | **`39,513 ms`** | **`2,366 ms`** | **`16.7×`** |
| `promise-pass.sil` | `669 B` | `genesis` / `pass()` / `claim()` | `626 / 314 / 155 ms` | `315 / 156 / 784 ms` | Sub-second both tiers |

## Takeaways

- Under real `80 KB` burst saturation on `v2.3.0`, large-script covenants (`vault.sil` `12.5 KB`, `peg.sil` `9.4 KB`) experienced multi-second to `37.4 s` confirmation tails at `1×` baseline fees, while `squarePlan` bump 2 restored sub-second to `~1 s` confirmations (**`9.1×`** end-to-end on `vault.sil`, **`58.1×`** on `peg.sil` `withdraw()`).
- Lightweight `promise-pass.sil` (`669 B`) cleared in sub-second latency even at `1×`.
- All ephemeral wallets were swept back to our TN10 wallet and verified at `0` UTXOs / `0.0000 tKAS` remaining. Companion log: `STP-KAS/tn-master` Findings 219–221.
