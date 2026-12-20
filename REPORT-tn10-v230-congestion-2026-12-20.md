# Live TN10 (v2.3.0) `kas-vault-lab` Covenant Execution Under Active Congestion (20 Dec 2026)

This is not a neuron clock and it does not arm a storm. Hosts are not named. Not Kaspa Dollar.
All private keys, wallet addresses, hostnames, IPs, ports, covenant IDs, and txids are omitted.

## Setup
- Local Testnet-10 `rusty-kaspa` **v2.3.0** wRPC node on Windows 11 Pro (synced, UTXO-indexed; public paths referenced as `C:\Users\Fermi\...`).
- All contracts compiled with `silverc` (`promise-pass.sil` `669 B`, `vault.sil` `12,493 B`, `peg.sil` `9,369 B`).
- Every covenant transaction ran concurrently with a live background congestion drizzle of `1,545 × 16 KB` payload transactions (`25.3 MB` payload) on the same v2.3.0 node.
- Ephemeral working bankroll swept **100%** back at completion (`0` UTXOs, `0.0000 tKAS` remaining).
- Counter is our local TN10 v2.3.0 node. Not Pulse's count.

## Results (Evidence A)

### 1. Version-1 `computeBudget` & `sigOpCount` on v2.3.0
- `version: 1` with `sigOpCount: 1`: **REJECTED** (inconsistent with transaction version 1).
- `version: 1` with `sigOpCount: 0`, `computeBudget: 0` and `2`: **REJECTED** on P2PK.
- `version: 1` with `sigOpCount: 0`, `computeBudget: 15`: **ACCEPTED**.
- `vault.sil` (`12,493 B`) and `peg.sil` (`9,369 B`) both cleared cleanly at `computeBudget: 20`.

### 2. Live Covenant Lifecycles Under Active v2.3.0 Congestion
| Contract | Size | Lifecycle Executed | `wasmMass` | Confirmation Latency |
| --- | ---: | --- | --- | --- |
| `promise-pass.sil` | `669 B` | genesis → 3-hop `pass()` → `claim()` | `2,096 / 2,479 / 2,007` (hops), `3,703` (claim) | `1,418 ms` (gen), `312 / 311 / 783 ms` (hops), `483 ms` (claim) |
| `vault.sil` | `12,493 B` | genesis → `seal()` (`cb=20`) → `deposit()` | `16,242` (seal), `15,759` (deposit) | `1,571 ms` (gen), `325 ms` (seal), `470 ms` (deposit) |
| `peg.sil` | `9,369 B` | genesis → `seal()` (`cb=20`) → `withdraw()` | `41,778` (seal), `193,636` (withdraw) | `1,103 ms` (gen), `795 ms` (seal), `1,904 ms` (withdraw) |

### 3. Adversarial Dual-Covenant 2-in/1-out Batching Check on v2.3.0
- Opened two live `promise-pass.sil` UTXOs and submitted a 2-in/1-out spend combining both into one successor output.
- **REJECTED** by v2.3.0 (`failed to verify the signature script: script ran, but verification failed`), confirming `require(this.activeInputIndex == 0)` + `OpCovInputCount(id) == 1` holds on v2.3.0 under active congestion. Both UTXOs were then cleanly claimed back.

## Companion
- `STP-KAS/tn-master`: [`docs/tn10-v230-congestion-covenant-stress-2026-12-20.md`](https://github.com/STP-KAS/tn-master/blob/main/docs/tn10-v230-congestion-covenant-stress-2026-12-20.md)
