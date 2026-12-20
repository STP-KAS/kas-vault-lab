# Live Public TN10 (v2.1.0) Covenant Execution & Adversarial Audit (20 Dec 2026)

This is a study. We are not claiming a stablecoin. There is no Kaspa Dollar mint on this network. Hosts, IPs, ports, private keys, wallet addresses, covenant IDs, and txids are omitted.

## Scope & Environment

- **Network:** Public Kaspa Testnet-10 (TN10), two independent public `rusty-kaspa` **v2.1.0** wRPC nodes (synced, UTXO-indexed). No private desk devnet, no v2.3.0 node, and no mainnet were touched.
- **Compiler:** `silverc` compiling all 7 `.sil` contracts in `contracts/` plus all **78/78** model unit tests in `model/*.test.mjs` (passed in `91.7 ms`, 0 failures).
- **Evidence labels:** **A** = observed directly on-chain on public TN10 v2.1.0 or verified compiler/test output; **B** = static source audit of `.sil` contracts; **C** = untested on v2.3.0 or sustained storm congestion.
- **Counter:** the two public TN10 v2.1.0 wRPC nodes. Not Pulse's count.

## 1. Compilation & Static Audit Matrix (Evidence A / B)

| Contract | Compiled Name | Redeem Script Size | Entries | Live Public TN10 v2.1.0 Tested |
|---|---|---:|---|---|
| `vault.sil` | `Vault` | `12,493 B` | 10 (`deposit,mint,noteBurn,noteLiquidate,noteMove,seal,vaultLiquidate,vaultMove,vaultRepay,withdraw`) | Yes: genesis → `seal()` → `deposit()` |
| `peg.sil` | `Peg` | `9,369 B` | 8 (`mint,noteRedeem,refreshNote,refreshSolo,refreshVault,seal,vaultRedeem,withdraw`) | Yes: genesis → `seal()` → `withdraw()` |
| `promise.sil` | `PromiseLock` | `990 B` | 3 (`add,claim,withdraw`) | Yes: genesis → `add()` → `withdraw()` → `claim()` |
| `promise-pass.sil` | `PromisePass` | `669 B` | 2 (`claim,pass`) | Yes: genesis → 3-hop `pass()` chain → `claim()` + adversarial suite |
| `clock.sil` | `Clock` | `236 B` | 1 (`prove`) | Yes: exact DAA-wait boundary (`WAIT = 25` DAA) |
| `clock-probe.sil` | `Probe` | `795 B` | 5 (`full,nodaa,nosig,open,touch`) | Yes: `full()` exact DAA-wait boundary (`WAIT = 25` DAA) |
| `ratio.sil` | `Ratio` | `494 B` | 4 (`fair,need,seize,short`) | Compiled cleanly (model-covered) |

### Static Audit Notes (Evidence B)
1. **Multi-input cross-satisfaction defense:** `vault.sil`, `peg.sil`, `promise.sil`, and `promise-pass.sil` enforce `require(this.activeInputIndex == 0)` plus `OpCovInputCount(id) == 1`, `OpCovInputIdx(id, 0) == 0`, and `OpCovOutputCount(id) == 1`. Unlike earlier single-index-free covenants we audited on TN10, this blocks 2-in/1-out dual-covenant batching (verified live below).
2. **Intentional 2-input fee-sponsor design:** Every spend preserves full covenant value across inputs/outputs and relies on an external P2PK sponsor input for miner fees. A 1-input zero-fee spend is rejected by public TN10 standardness (verified live below).
3. **Zero-surplus brick edge case in `promise-pass.sil`:** `claim()` requires `locked > promise` (`surplus > 0`). Unlike `promise.sil`, `promise-pass.sil` has no `add()` entry. If a genesis UTXO is funded with `locked == promise` (zero surplus), `claim()` can never succeed and the UTXO can only `pass()` indefinitely.

## 2. Transaction Version 1 `computeBudget` Findings (Evidence A)

Observed live against public TN10 `v2.1.0` nodes:
- Setting `sigOpCount: 1` on a `version: 1` transaction fails RPC validation: `RpcTransactionInput.sig_op_count is inconsistent with transaction version 1`. Version-1 inputs must set `sigOpCount: 0` and commit script execution units via `computeBudget`.
- Observed script-unit limit formula: `limit = computeBudget * 10,000 + 9,999`:
  - `computeBudget = 0` → rejected (`used=100000, limit=9999`)
  - `computeBudget = 2` → rejected (`used=100000, limit=29999`)
  - `computeBudget = 15` → accepted for P2PK (`100,000` units) and small covenants (`limit=159999`)
  - `computeBudget = 20` → accepted even for `vault.sil` (`12,493 B`) and `peg.sil` (`9,369 B`) `seal()` (`limit=209999`)

## 3. Live Public TN10 v2.1.0 Lifecycle Results (Evidence A)

### 3.1 `promise-pass.sil` (`669 B`) — 3-Hop Chain + `claim()`
- Genesis (`15 tKAS` locked, `10 tKAS` promise): confirmed at DAA `654127500` (`868 ms`, cross-node delta `0 ms`).
- Hop 1 (role A → role B): confirmed at DAA `654127512`, `wasmMass = 2,007`, fee `200,700 sompi`, `1,302 ms`, cross-node delta `0 ms`.
- Hop 2 (role B → role C): confirmed at DAA `654127520`, `wasmMass = 2,007`, fee `200,700 sompi`, `871 ms`, cross-node delta `0 ms`.
- Hop 3 (role C → role A): confirmed at DAA `654127542`, `wasmMass = 2,007`, fee `200,700 sompi`, `1,302 ms`, cross-node delta `0 ms`.
- `claim()` (`10 tKAS` promise + `5 tKAS` surplus): confirmed at DAA `654127561`, `wasmMass = 2,375`, fee `237,500 sompi`, `867 ms`, cross-node delta `0 ms`.

### 3.2 `promise.sil` (`990 B`) — Full Lifecycle
- Genesis (`15 tKAS` locked, `10 tKAS` promise): confirmed at DAA `654127574`.
- `add(+5 tKAS -> 20 tKAS)`: confirmed at DAA `654127591`, `wasmMass = 2,300`, `864 ms`.
- `withdraw(-3 tKAS -> 17 tKAS)`: confirmed at DAA `654127609`, `wasmMass = 3,951`, `869 ms`.
- `claim()`: confirmed at DAA `654127625`, `wasmMass = 2,696`, `869 ms`.

### 3.3 `clock.sil` (`236 B`) vs `clock-probe.sil` (`795 B`) — Exact DAA-Wait Boundary
Earlier private desk-devnet notes recorded `clock.sil` `prove()` failing while `clock-probe.sil` `full()` succeeded. On live public TN10 `v2.1.0`, **both contracts worked identically and cleanly**:
- `clock.sil` `prove()` (`WAIT = 25` DAA, `born = 654127639`, `need = 654127663`):
  - Early spend at virtual DAA `654127645`: **REJECTED** (`transaction input #0 is not finalized`).
  - Mature spend at virtual DAA `654127667`: **ACCEPTED** at DAA `654127671`, `wasmMass = 1,540`.
- `clock-probe.sil` `full()` (`WAIT = 25` DAA, `born = 654127685`, `need = 654127709`):
  - Early spend at virtual DAA `654127688`: **REJECTED** (`transaction input #0 is not finalized`).
  - Mature spend at virtual DAA `654127713`: **ACCEPTED** at DAA `654127721`, `wasmMass = 2,100`.

### 3.4 `vault.sil` (`12,493 B`) & `peg.sil` (`9,369 B`) — Large-Script Compatibility on v2.1.0
Both >9 KB / >12 KB P2SH covenant scripts executed cleanly on live public TN10 `v2.1.0` without hitting script-size limits:
- `vault.sil` (`12,493 B`):
  - Genesis (`10 tKAS`, `sealed=0`): confirmed at DAA `654131496` (`767 ms`, delta `0 ms`).
  - `seal()` (`sealed=0 -> 1`): **ACCEPTED** with `computeBudget = 20`, `wasmMass = 13,798`, DAA `654131504` (`766 ms`, delta `0 ms`).
  - `deposit(+2 tKAS -> 12 tKAS)`: **ACCEPTED**, `wasmMass = 13,732`, DAA `654131521` (`1,347 ms`).
- `peg.sil` (`9,369 B`):
  - Genesis (`10 tKAS`, `sealed=0, quote=0`): confirmed at DAA `654131619` (`774 ms`, delta `0 ms`).
  - `seal()` (`sealed=0 -> 1`): **ACCEPTED** with `computeBudget = 20`, `wasmMass = 10,674`, DAA `654131628` (`776 ms`, delta `0 ms`).
  - `withdraw(-4 tKAS -> 6 tKAS)`: **ACCEPTED**, `wasmMass = 10,679`, DAA `654131642` (`772 ms`).

## 4. Adversarial & Competition Suite (Evidence A)

| Test Case | Expected | Observed on Public TN10 v2.1.0 |
|---|---|---|
| `pass_to_same_bearer` | Reject | **REJECTED** (`script ran, but verification failed`) |
| `pass_to_zero_key` | Reject | **REJECTED** (`script ran, but verification failed`) |
| `pass_wrong_signer` | Reject | **REJECTED** (`script ran, but verification failed`) |
| `claim_surplus_minus_1` | Reject | **REJECTED** (`script ran, but verification failed`) |
| `claim_1in_zero_fee` | Reject | **REJECTED** (`transaction is not standard: transaction has 0 fees which is under the required amount of 321500 for compute mass 3215`) |
| `activeInputIndex == 1` (covenant at idx 1) | Reject | **REJECTED** (`script ran, but verification failed`) |
| **True 2-in/1-out dual-covenant batching** (two live `promise-pass` UTXOs → 1 output) | Reject | **BLOCKED** (`script ran, but verification failed`) |
| **Competing covenant spend race** (1× fee on node A vs 3× fee on node B) | Higher fee wins | Both nodes accepted their competing tx; **3× fee tx won** in `1,136 ms` |

## 5. Limits (Evidence C)
- All live runs used public TN10 `v2.1.0` nodes under quiet mempool conditions; behavior on `v2.3.0` nodes or under sustained `> 50,000` mempool congestion was not re-tested here.
- Oracle-signed `mint()` / `vaultRedeem()` / `vaultLiquidate()` paths in `vault.sil` and `peg.sil` were not executed in this pass (only `seal()`, `deposit()`, and `withdraw()` were exercised live).
