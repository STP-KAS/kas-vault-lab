# TN10 `v2.3.0` Live Honest & Adversarial Verification of `promise-pass.sil` (20 Dec 2026)

> **Experimental. This is not a stablecoin.** tKAS has no value.

- **Evidence level:** **A** (all compiles, live transactions, confirmations, and on-chain rejections observed directly on a local synced Windows 11 Pro `kaspad v2.3.0` TN10 node with UTXO index, `vDAA ~654,232,004`, compiled with `silverc` `0.1.0`).
- **Counter:** Local TN10 `v2.3.0` node. Not Pulse's count.
- **Sanitization:** Hosts, IPs, ports, private keys, wallet addresses, covenant IDs, and transaction IDs are omitted.

## 1. Contract & Setup

We compiled `contracts/promise-pass.sil` (`669 B` redeem script, `state_span: { offset: 1, len: 75 }`) for six constructor-argument variants (`pp_first`, `pp_handed`, `pp_changed_promise`, `pp_changed_locker`, `pp_zero_bearer`, `pp_self_bearer`) with `LOCK = 200,000,000` sompi (`2.0 tKAS`), `PROMISE = 100,000,000` sompi (`1.0 tKAS`), and `SURPLUS = 100,000,000` sompi (`1.0 tKAS`).

## 2. Live `v2.3.0` Lifecycle & Adversarial Results (Evidence A)

| Step | Action | Expected | Observed on `v2.3.0` | Metrics |
| --- | --- | --- | --- | --- |
| Genesis | Lock `2.0 tKAS` into `pp_first` with genesis covenant | Accept | **CONFIRMED** | `redeem 669 B`, `wasmMass 20,286`, `fee 500,000`, `207 ms`, `covenantId` attached |
| `adv1` | `locker` tries `pass(bearer2)` | Reject | **REJECTED** | `script ran, but verification failed` |
| `adv2` | `attacker` tries `pass(attacker)` | Reject | **REJECTED** | `script ran, but verification failed` |
| `adv3` | `bearer1` tries `pass(bearer2)` mutating `promise` (`2×`) | Reject | **REJECTED** | `script ran, but verification failed` |
| `adv4` | `bearer1` tries `pass(bearer2)` mutating `locker` to `attacker` | Reject | **REJECTED** | `script ran, but verification failed` |
| `adv5` | `bearer1` tries `pass(bearer2)` skimming `0.1 tKAS` from output 0 | Reject | **REJECTED** | `script ran, but verification failed` |
| `adv6` | `bearer1` tries `pass(bearer1)` (`nextBearer == bearer`) | Reject | **REJECTED** | `script ran, but verification failed` |
| `adv7` | `bearer1` tries `pass(0x00*32)` (`nextBearer == zeros()`) | Reject | **REJECTED** | `script ran, but verification failed` |
| Honest `pass` | `bearer1` calls `pass(bearer2)` (`pp_first -> pp_handed`) | Accept | **CONFIRMED** | `cb = 40`, `wasmMass 9,134`, `fee 1,000,000`, `406 ms`, `covenantId` preserved |
| `adv8` | Old bearer (`bearer1`) tries `claim()` on `pp_handed` | Reject | **REJECTED** | `script ran, but verification failed` |
| `adv9` | `locker` tries `claim()` on `pp_handed` | Reject | **REJECTED** | `script ran, but verification failed` |
| `adv10` | `bearer2` tries `claim()` with altered split (`0.5 / 1.5 tKAS`) | Reject | **REJECTED** | `script ran, but verification failed` |
| `adv11` | `bearer2` tries `claim()` redirecting `surplus` to `attacker` | Reject | **REJECTED** | `script ran, but verification failed` |
| `adv12` | `bearer2` tries `claim()` redirecting `promise` to `attacker` | Reject | **REJECTED** | `script ran, but verification failed` |
| Honest `claim` | `bearer2` calls `claim()` on `pp_handed` | Accept | **CONFIRMED** | `cb = 40`, `wasmMass 9,134`, `fee 1,000,000`, `416 ms`, `locker +1.0 tKAS`, `bearer2 +1.0 tKAS`, covenant UTXO spent |

## 3. Practical `v2.3.0` SDK Catch

- In `kaspa-wasm`, passing a `new kaspa.CovenantBinding(authIdx, new kaspa.Hash(covId))` instance into a `TransactionOutput` consumes the wasm handle; reusing the same JS variable across multiple transaction-building attempts silently leaves `output.covenant === undefined` on subsequent transactions. Always instantiate a fresh `CovenantBinding` per transaction/attempt.
- All 6 ephemeral P2PK roles (`bank`, `locker`, `bearer1`, `bearer2`, `attacker`, `sponsor`) were swept back to `0.0000 tKAS` (`0` UTXOs remaining).
