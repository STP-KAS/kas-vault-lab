# TN10 `v2.3.0` Live Oracle `datasig` Lifecycles: `vault.sil`, `peg.sil`, `clock.sil`, `clock-probe.sil` (2026-12-20)

- **Evidence level:** A (live on-chain Testnet-10 `kaspad v2.3.0` execution, local synced Windows 11 Pro node with UTXO index, `vDAA ~654,207,319`)
- **Compiler:** SilverScript `v1.0.0` (`silverc`)
- **Oracle format:** BIP340 Schnorr `datasig` over `blake3(num2bin8(price) || num2bin8(notBefore) || num2bin8(expiry))` using fresh ephemeral keys
- **Counter:** Not Pulse's count

## Summary

We compiled and executed full live oracle-signed (`datasig`) lifecycles for `vault.sil` (`12,493 B`), `peg.sil` (`9,369 B`), `clock-probe.sil` (`795 B`), and `clock.sil` (`236 B`) on `kaspad v2.3.0` (TN10). Every positive entrypoint, 2-input covenant transition, and negative oracle/finality check behaved as expected on-chain.

### Operational observations on `v2.3.0`

1. **`tx.version == 1` P2PK fee inputs require `computeBudget >= 10`:** In `v2.3.0`, a P2PK fee-sponsor input in a `version: 1` covenant transaction consumes `100,000` script units for `OP_CHECKSIG` (exceeding the `9,999` free tier), and all inputs must carry `sigOpCount: 0`. Setting `computeBudget: 15` on P2PK sponsor inputs and `20–35` on covenant inputs before signing cleared every transaction cleanly.
2. **`clock.sil` (`prove()`) confirms live on `v2.3.0`:** Both `clock-probe.sil` (`full()`) and `clock.sil` (`prove()`) rejected early spends before `born + 25 - 1` DAA (`transaction input #0 is not finalized`) and confirmed mature spends after 25 DAA. On 10 BPS TN10, re-reading the UTXO's settled `blockDaaScore` after the wait window avoids initial-confirmation DAA jitter.
3. **2-input covenant authorization indices:** `vault.sil` `moveShape` (`vaultMove` + `noteMove`) and `peg.sil` `pairShape` (`refreshVault` + `refreshNote`) require `CovenantBinding(authIdx=0)` on output 0 and `CovenantBinding(authIdx=1)` on output 1.

## 1. `clock-probe.sil` & `clock.sil` (`WAIT = 25` DAA)

| Contract | Script bytes | Early spend | Mature spend (`cb`) | WASM mass | Conf latency |
| --- | ---: | --- | --- | ---: | ---: |
| `clock-probe.sil` (`full`) | `795 B` | **REJECTED** (`transaction input #0 is not finalized`) | **CONFIRMED** (`cb=25`) | `62,566` | `328 ms` |
| `clock.sil` (`prove`) | `236 B` | **REJECTED** (`transaction input #0 is not finalized`) | **CONFIRMED** (`cb=25`) | `62,566` | `545 ms` |

## 2. `vault.sil` (`12,493 B`) — Lineage A (Mint, Negative Oracle Tests, Move, Repay/Burn, Withdraw)

Parameters: `collateral = 3.0 tKAS`, `carrier = 0.2 tKAS`, `dust = 0.2 tKAS`, `ratioBps = 20000`, `liqBps = 15000`, `bonusBps = 500`, `mintAmount = 100` cents, `price = 100,000,000` sompi.

| Step | Entrypoint(s) | `cb` | WASM mass | Outcome on `v2.3.0` | Conf latency |
| --- | --- | ---: | ---: | --- | ---: |
| 1 | `genesis` | `15` | `21,944` | **CONFIRMED** | `437 ms` |
| 2 | `seal(ownerSig)` | `20` | `13,798` | **CONFIRMED** | `324 ms` |
| 3a | Negative: wrong oracle pubkey (`mint`) | `35` | `203,180` | **REJECTED ON-CHAIN** (`script ran, but verification failed`) | — |
| 3b | Negative: expired oracle window (`mint`) | `35` | `203,180` | **REJECTED ON-CHAIN** (`script ran, but verification failed`) | — |
| 3c | Negative: corrupted 64-byte `datasig` (`mint`) | `35` | `203,180` | **REJECTED ON-CHAIN** (`script ran, but verification failed`) | — |
| 4 | `mint()` (real oracle `datasig`) | `35` | `203,180` | **CONFIRMED** (Vault + Note UTXOs created) | `212 ms` |
| 5 | `vaultMove` + `noteMove` (2-input, transfer Note to new owner) | `25` | `181,177` | **CONFIRMED** | `981 ms` |
| 6 | `vaultRepay` + `noteBurn` (2-input, signed by new Note owner) | `25` | `26,417` | **CONFIRMED** (debt cleared to `0`) | `438 ms` |
| 7 | `withdraw` down to `DUST` (oracle `datasig`) | `29` | `188,795` | **CONFIRMED** (`2.8 tKAS` reclaimed) | `323 ms` |

## 3. `vault.sil` (`12,493 B`) — Lineage B (Underwater Oracle Liquidation)

Parameters: same as Lineage A, with underwater `crashPrice = 250,000,000` sompi (`seized = 2.625 tKAS` paid to liquidator, `0.375 tKAS` left in vault).

| Step | Entrypoint(s) | `cb` | WASM mass | Outcome on `v2.3.0` | Conf latency |
| --- | --- | ---: | ---: | --- | ---: |
| 1 | `genesis` | `15` | `14,565` | **CONFIRMED** | `329 ms` |
| 2 | `seal(ownerSig)` | `20` | `13,798` | **CONFIRMED** | `330 ms` |
| 3 | `mint()` (Note minted to liquidator) | `35` | `203,069` | **CONFIRMED** | `430 ms` |
| 4 | `vaultLiquidate` + `noteLiquidate` (2-input, `crashPrice`) | `30` | `77,765` | **CONFIRMED** (`2.625 tKAS` seized, `0.375 tKAS` left) | `542 ms` |

## 4. `peg.sil` (`9,369 B`) — Full Oracle-Signed Lifecycle

Parameters: `collateral = 3.0 tKAS`, `q1 = 95,000,000`, `q2 = 100,000,000`, `mintAmount = 100` cents.

| Step | Entrypoint(s) | `cb` | WASM mass | Outcome on `v2.3.0` | Conf latency |
| --- | --- | ---: | ---: | --- | ---: |
| 1 | `genesis` | `15` | `21,944` | **CONFIRMED** | `108 ms` |
| 2 | `seal(ownerSig)` | `20` | `10,674` | **CONFIRMED** | `329 ms` |
| 3 | `refreshSolo(95,000,000)` (oracle `datasig`) | `25` | `10,692` | **CONFIRMED** | `875 ms` |
| 4 | `mint(100, 100,000,000)` (oracle `datasig`) | `32` | `203,069` | **CONFIRMED** | `228 ms` |
| 5 | `refreshVault` + `refreshNote` (2-input, `100,000,000`) | `25` | `180,325` | **CONFIRMED** | `435 ms` |
| 6 | `vaultRedeem` + `noteRedeem` (2-input) | `25` | `46,992` | **CONFIRMED** (`1.0 tKAS` + `0.2 tKAS` carrier paid, `2.0 tKAS` left) | `773 ms` |
| 7 | `withdraw` down to `DUST` | `25` | `186,062` | **CONFIRMED** (`1.8 tKAS` reclaimed) | `770 ms` |

## Clean sweep

All 11 ephemeral P2PK roles were swept back to `0.0000 tKAS` remaining after the run (sealed `vault.sil`/`peg.sil` UTXOs retain only their contract-enforced `0.2 tKAS` `DUST` floor; `clock`/`clock-probe` UTXOs retain `0.5 tKAS` each).
