# Findings

This is a study. We are not claiming a stablecoin, a product, or money. This is not Kaspa Dollar.

This page is a short extract of the position, the fixed promise, and the public pages as they were read on 3 Nov 2026. The long notes were not rewritten. The transaction ids stay in `RESULTS.md`. The pages were not read again on 5 Nov 2026.

## What position.sil enforces on a step

`contracts/position.sil` has one quote. While `debt` is above 0, `step` and `stepNote` may replace it. `withinCap` requires `price * 4 >= quote * 3` and `price * 3 <= quote * 4`. That is three quarters through four thirds of the quote stored on that input. A doubling fails. A halving fails. The next step is capped against the quote the previous step stored, because `emit` writes the new quote.

The step's lock time is a DAA count. `daaLock` sets it to `OpTxInputDaaScore(0) + hourWait - 1` and refuses the maximum sequence. `hourWait` was 8 on the devnet. That is a desk wait. It is not an hour. The holder does not sign the step. The key signs the new quote together with the old quote and the covenant id. There is no entry that stores a quote from the key alone. Mint still requires the owner, and mint still uses the millisecond window.

The first covenant stepped from 300000000 to 400000000. Redeem `5cd061fb74e50b0fb32948bfe62527a28dfd30b7749e0d8c1e3405da188c3f34` paid 80000000 sompi. `fairSompi(20, 400000000)` is 80000000. The second covenant stepped from 400000000 to 533333333, which is `floor(400000000 * 4 / 3)`. Redeem `b50c6cc4e52d7d67df3e8fd02f0ea8ce9f02d69ba6757a1ddeaae75adb742553` paid 106666667 sompi. A doubling and a reused lock were rejected. The node text was that the script ran and verification failed.

`liqBps` is 20000 and `bonusBps` is 500. `policy` checks them. No entry spends them. The fee is another coin. The miner is paid the full KAS reward. This is not a coinbase rule.

The participation gate is not in the script. `positionWindow` in `model/position.mjs` is true only when half of the votes is at least half of hashrate. `positionWindow(10000)` is true. `positionWindow(9000)` and `positionWindow(5000)` are false. That check was not mined. This desk is the only miner on the private devnet.

## What promise.sil enforces on a fixed count

`contracts/promise.sil` stores one promise. There is no quote, no step, and no oracle. `add` increases the lock and calls `same`, so the promise is unchanged. `withdraw` pays the locker only what leaves at least the promise. `claim` pays output 1 the promise and output 0 the surplus, then leaves no covenant output. The script requires `locked > promise` and `surplus > 0`. Pay plus surplus equals the lock. The fee is another coin. The bearer signs the claim. The locker signs add and withdraw.

On the half-split devnet the lock was 200000000 sompi and the promise was 100000000. Adding 50000000 kept covenant `e751f84ff6995cd9bfa185031ce4644c7ec48c6e6e0217cff6a2ab87978d351e`. A withdraw of 150000001 was rejected. A withdraw of 50000000 was included. A claim that paid 50000000 was rejected. Claim `c91cca61e197b4d8f481f4f03e8c7a9162450530556c85b673a29769be513b7c` paid the bearer 100000000 and returned 100000000. The covenant was gone. Each fee was 5000000 sompi and the next free coinbase half carried it. The locked half stayed 2200000000.

`model/promise.mjs` still returns a surplus of 0 when the lock equals the promise. `chainClaimAllows` is false for that case. The equal lock was not broadcast. On 5 Nov 2026 the model command passed 52 tests. The new test is that split. The 51 passes recorded on the morning of 4 Nov are unchanged. The promise moves when KAS moves. It was not asked to stay near a dollar.

## What the public pages still claim

This is the 3 Nov 2026 reading of the Kaspa Dollar pages. It is not a new reading.

Their vault opens at 2.5 times or above. From 2.0 to 2.5 the owner does not mint and does not withdraw. Below 2.0 anyone may partially liquidate back toward 2.0. Below 1.0 part of the note is unbacked. The block reward stays whole. A fee sits beside it, and the amount is not published. The covenants are unpublished. The whitepaper page showed "Publishing on 8 November 2026" and had no paper body.

The price is a median of coinbase payloads. A window has a price when at least half of its blocks voted. At that thinnest window, half of the votes is a quarter of hashrate. Their pictures and their heading both support that floor. The position's model refuses a price until half of the votes is at least half of hashrate. One missing vote then leaves no price. Their page still prices the thinner window.

The mint price may fall at once, may rise by at most 10 percent an hour, and does not sit above the median. The liquidation price is also the redeem price. One bullet says that decrease is uncapped and the rise is at most 25 percent an hour. The chart, the four conditions, and the fall-limit section say the liquidation price falls by at most 25 percent an hour and jumps up. Both sentences were on the page. The five times do not name a clock. `peg.sil` was not changed to their 2.5 and 2.0 bands.

## Open holes

- The key can still move an outstanding quote by one capped step. The holder does not sign that step.
- On `peg.sil`, `refreshSolo` still stores a quote when the debt is 0. An outstanding note keeps the mint quote.
- Mint still compares the millisecond window the signer wrote. A window can be included after it should have closed. The script does not read the including block's timestamp.
- The step uses a DAA lock. The mint uses a timestamp. A lock time is one of those two domains. The threshold is 500000000000.
- The participation floor is a model check. It was not mined.
- The public pages still contain both the uncapped-decrease bullet and the 25 percent an hour sentences.
- `position.sil` stores liquidation fields and does not spend them. `peg.sil` does not liquidate. The 27 Oct `vault.sil` is a different instrument and was not part of these runs.
- The promise script requires a surplus above zero. The model still allows zero. That equal case was not broadcast.
- Finality depth was not waited. A failed script comes back as one sentence.

## The compiler, 5 Nov 2026

The broadcasts were compiled with the desk binary `C:\Users\Remco\tools\silverc\silverc.exe`. Its SHA-256 is `2104b9792d9e6333afddc2f4300f502d3010ead052094696e66af1dfa947ac8e`. That is the Windows asset from SilverScript `v1-rc1`, published 30 Aug 2026. The sources say `pragma silverscript ^0.1.0`. The artifact field is `compiler_version` `0.1.0`.

The Windows asset from the `v1.0.0` release, published 9 Sep 2026, has SHA-256 `ce1e0ef5f1f415f371d3d2426e788597a388635da8cbe93e72e95a4f754b29af`. It compiled `contracts/promise.sil`, `contracts/position.sil`, and `contracts/peg.sil` from the same sources and the same constructor arguments. Each bytecode matched the desk binary, including a position constructor with quote 400000000. The artifact field stayed `0.1.0`. The four commits from `v1-rc1` to `v1.0.0` add resource checks and a version label. They did not change the bytes these three files emit.

The comparison used placeholder constructor bytes for the promise and the position. Those hashes are not the redeems the node ran. The recorded lengths still match: the promise is 990 bytes and the position is 9108. The desk binary was not replaced. No covenant was opened.

## Left undone

The sentences below are the extract. The handoff is the next section. The constructor integers are the section after that.

No new covenant was written. `position.sil`, `promise.sil`, and `peg.sil` were not edited. The second-step cap and the participation gate were already tests in `model/position.test.mjs`, so they were not copied into a new contract. Liquidation was not added. A miner median was not added. A freeze was not added. The Kaspa Dollar pages were not fetched again. The long notes were not rewritten. No transaction was broadcast. The private devnet was not restarted.

## A bearer handed the same count, 5 Nov 2026

The section above is the extract. This section is the later measurement.

`contracts/promise.sil` was not edited. It still has no entry that changes the bearer. `contracts/promise-pass.sil` is a different file. It has `pass` and `claim`. It has no add and no withdraw. The desk compiler emitted 669 bytes. The same length came back for the next bearer and for a promise of 200000000.

On the half-split devnet the lock was 200000000 sompi and the promise was 100000000. Virtual DAA went from 1296 to 1300. The past median on this read was `1793578216327`. The script does not read it. Covenant `f772aab3e9064fc46bdc4972bcfae0d3ddc7dd8f7510a6f29e7a49de1d498138`. Open `ec3fc3134065c16fb7b4c36c39afa96dc57550db2eca386ef539278cb00e41c6` is in header DAA 1296. Its output script is the first bearer. A pass that paid a redeem compiled for a promise of 200000000 was rejected. That id, `1f6441e8d600989d0d87e95bdf7f60307ce3772a7abd5ba7c10816a20606bd0c`, is not in the chain. The locker signature was rejected. The included pass is `c82ff68ee8e66c4c459d26e5792fae7b4cbd2e612d600af6de1e4ce01003f272`, header DAA 1297. The output script is the next bearer. The covenant id is the same. Those two signatures share one transaction id because a version-1 id does not cover the signature script. The first bearer's claim was rejected. The included claim is `a4717649bd49b02f001bf0ff0e7a24bfff196d62d722a920eaf5b7b75e4843ac`, header DAA 1298. Output 0 paid the locker 100000000. Output 1 paid the next bearer 100000000. The covenant is gone. The next bearer is the address that mines this devnet. There is no fourth key. The pay is an ordinary output. Each fee was 5000000 sompi, and the next free coinbase half carried it. The locked half stayed 2200000000 and still carries `STP1`. The model command passed 52 tests. The model was not changed. Finality was not waited.

This names who may later claim a fixed count. The count stayed. It does not sell KAS, and it does not name a dollar. `promise.sil` still cannot change its bearer.

## The handoff integers, 5 Nov 2026

No node was started. No covenant was opened. `promise.sil`, `promise-pass.sil`, `position.sil`, and `peg.sil` were not edited.

`model/promise-pass.mjs` refuses a pass to the same bearer or the zero key, and it refuses a changed lock or a changed promise. `passClaimAllows(200000000, 100000000)` is true. `passClaimAllows(200000000, 200000000)` is false. `claimPays(200000000, 200000000)` still returns a surplus of 0. The command passed 56 tests, with 0 failures. The 52 passes in the section above stay there. The morning of 4 Nov stays at 51.

The position driver passes 25000, 20000, and 500 after the debt and the oracle. Those are the mint ratio, the liquidation line, and the bonus. `policy` checks them. No entry spends them. This pass did not read those three integers out of a chain script. The peg driver passes 20000, 15000, and 500. Those numbers were not copied into `peg.sil`.

`position.sil` has no entry that adds collateral. `withdraw` can reduce the collateral while the debt is above 0 only when what remains meets the mint ratio.

A pass to the same bearer was not broadcast. A lock equal to the promise was not broadcast on this file. There is no withdraw, so a rejected claim would leave the sompi in the covenant. The previous bearer's claim is already `a4717649bd49b02f001bf0ff0e7a24bfff196d62d722a920eaf5b7b75e4843ac`. It was not submitted again.

The local calculator accepted 2000000 sompi on `fd74b8433ccd63d2ea3d5b5e7f2f687eaab34f4293b2ba4560f1dc5be9397e5e`. The node required 3784000 for transient mass 37840. The position driver now starts at 5000000. That floor is the driver's number. It does not show that the calculator matches the node.

This is a study. We are not claiming a stablecoin.

## The oracle he named, 6 Nov 2026

On 6 Nov 2026 the posts say the oracle is his own design, inspired by SchellingCoin and BIP 100, and that it is meant to do more than price KSD. SchellingCoin commits a hash before the reveal and pays the band around the median. The 3 Nov reading is a public coinbase median. BIP 100 moves a block-size limit on 1512 of 2016 votes, by at most 5 percent, and a missing vote counts as the current limit. `minAttackerBps(5000)` remains 2500. The command passed 57 tests and printed 0 failures. The 56 stays in the section above it in `STUDY.md`.

The oracle was not built. This desk is the only miner on the private devnet. A payload does not make the hash useful work. The second income, as read on 3 Nov, is a fee beside the subsidy, and the amount is still unpublished. The pages were not read again.

This is a study. We are not claiming a stablecoin.

## The brake and the haircut, 6 Nov 2026

A cut of 100 basis points of the month-0 subsidy of 4400000000 sompi is 44000000. The finder keeps 4356000000. The cut does not exceed the keep. A cut taken from every block leaves the sompi share equal to the block share. `bandForfeitSompi` is 0 when the coalition has at least as many votes as the other side, which is the tie `votesMoveMedian` already counts as a move. 1500 against 1500, inside a window of 6000, forfeits nothing.

BIP 100's 2016 blocks are 14 days on Bitcoin and 201600 milliseconds at 10 blocks a second, 6000 times shorter. Fifteen steps of the 5 percent floor take 1000000 to 2078921, past 2000000. On Kaspa blocks that is 30240 blocks and 3024 seconds of calculation. The closed text applies the new limit to the next period. The same fifteen steps across 12096000-block periods are 181440000 blocks and 210 days. The 10 percent hourly cap takes 8 steps to pass 2000000, which is 288000 blocks. The command passed 58 tests and printed 0 failures. The 57 stays in the section above.

No node was started. No new devnet was started. No contract was edited. The subsidy table was not edited. SchellingCoin's 28 March 2014 note says an entity with more than half the votes can set the median, and that cryptography does not know the temperature in Berlin. Liquity's oracle page still requires an ETH price. The promise remains a count of sompi.

This is a study. We are not claiming a stablecoin.

## Home ASICs, asked on 6 Nov 2026

Four or five home ASICs on a private devnet would still be one operator. `blockSpread(6000, 2000)` is 30 blocks. A fifth of that window is 1200, and 1200 plus 30 stays under the thin-window tie of 1500. Two fifths are 2400, and the spread of 37 leaves them above 1500. The spread assumes one winner per block. An ASIC does not wait for the driver. A stratum bridge would be this desk writing the payload. No pool setting was changed. No ASIC was pointed anywhere. The command passed 59 tests and printed 0 failures. The 58 stays in the section above.

This is a study. We are not claiming a stablecoin.

## His review of fd0b3eb, 6 Nov 2026

The review is an opinion of commit `fd0b3eb9fe5eec27d9a1b20a1876df6a71eb6a86`. It is not a work order. The repository was left unchanged. The distance from 1200 blocks to the thin-window tie of 1500 is about 9.68 standard deviations, and 30 is one floored deviation. A fifth of the window, 1200 blocks, can be half the votes only when the voting total is at most 2400, and a priced window of 6000 blocks asks for 3000 votes. The review wrote `440000000` where the recorded per-block haircut is `44000000`. A tie returns 0 at either figure. `fits` stays true while a quote key is set. `clock.sil` `prove` and `clock-probe.sil` `full` call the same four checks, and this pass did not compile them. The 59 stays in the section above. The review's opinion matches the brake note: the claim the script can keep is a count of sompi.

## Kaspa only, 6 Nov 2026

The study follows Kaspa. A page about an oracle on another chain is not an input. A fifth of a 6000-block window is 1200 blocks. Twice that is 2400, and a priced window asks for 3000. Nine spreads of 30 leave 1470, still under 1500. Ten land on 1500. A quarter of hashrate, 1500 against 1500, is the thin-window tie and the smallest voting total that prices the window. A new devnet was not started. The command passed 60 tests and printed 0 failures. The 59 stays in the section above.

## The constructor, read back, 6 Nov 2026

The half devnet already running answered. Virtual DAA on this read was 1300. No new covenant was opened, and no coin moved. The seal `05ea3597a63d0cabd735b9247f64a4a39e4f558ed3fd378da719ca537d10d7b7` pushes 9108 bytes that equal a fresh open compile. The mint `76d60636c77be94e0711ce9a7dca275e5c89a19c144fb75009d83298b6ccb02d` pushes 9108 bytes that equal the sealed compile. The two compiles differ by one byte, at offset 192, which is 0 before the seal and 1 after it. A byte of value 8 precedes each integer. Offset 165 holds 25000, offset 174 holds 20000, and offset 183 holds 500, each once, in both scripts. The first seal output is the pay-to-script-hash of the sealed compile. The second position was not read. `liqBps` and `bonusBps` stay stored. The model command was not run again. The 60 stays in the section above.

## The DAA copy, left on paper, 7 Nov 2026

The DAA-score copy is not built. This desk starts no new node. The mini PC starts no miner. The Grok Bot machine leaves the box miner on its public work and does not edit this repository. The home ASIC machines stay on their current work. Entry 0 of the local subsidy table pays 4400000000 sompi per block at 10 a second. Entry 53 pays 206017223 sompi per block, which is the public reward recorded on 3 Nov 2026, 2.06017223 KAS. No live DAA was read. The command passed 61 tests and printed 0 failures. The 60 stays in the section above. Three of one person's machines would still be choosing the payloads. The study continues in the notes.

## Their pages, read again on 7 Nov 2026

The whitepaper still says "Publishing on 8 November 2026" and the body was not there. The countdown showed 0 days and 19 hours. The docs leader sentence is unchanged: Alexander Safstrom, author of KIP-16, with the help and support of the rest of the Kaspa core team. On this fetch the liquidation bullet matches the chart: it jumps up and falls by at most 25 percent an hour. The uncapped-decrease bullet from the 3 Nov reading is not in this fetch. The compounding and the anchor stay unpublished. `minStopBps(10000)` is 5001 and `minAttackerBps(10000)` is 5000. `minStopBps(9000)` is 4001 and `minAttackerBps(9000)` is 4500. `minStopBps(5500)` is 501, their picture of 11 blocks out of 20. `minStopBps(5000)` is 1. The share that stops was voting, and then it leaves. The command passed 62 tests and printed 0 failures. The 61 stays in the section above. No new devnet was started. `peg.sil` was not edited.

## The step that does not fit, 7 Nov 2026

The fundraiser is not an input. A mint of 20 cents at quote 300000000, opened at the script's own ratio, locks 150000000 sompi. Three maximum rises store 711111110. The redeem would pay 142222222 and leave 7777778, under the dust of 20000000. The cap allows that rise. A quote of 650000000 still leaves 20000000. The step back asks for the oracle signature. `vaultRedeem` does not, and it cannot lower the quote. The file has no add and no repay. The vault that held 200000000 sticks on the fourth rise, at 948148146, leaving 10370370. That covenant was already redeemed. This pass did not submit it. `position.sil` was not edited. The command passed 63 tests and printed 0 failures. The 62 stays in the section above.

## The whitepaper, read on 9 Nov 2026

This is a study. We are not claiming a stablecoin. The posts read, in order, are Hans Moog `2119793270712603048`, Michael Sutton `2119782677804970302`, and KaspaDollar `2119399540528726296`. The whitepaper page was fetched the same day. The author line says Alexander Säfström, an independent researcher and a core contributor to the Kaspa network. That sentence does not say the Kaspa core team built the coin. The hour is proven selected-parent time, compound, and the new time is counted once. `(11/10)^7` is under 2 and `(11/10)^8` is over 2. `(3/4)^8` is still over one tenth. `(3/4)^9` is under. `recountedHours(6000, 600)` is 1000. `lowerMedianIndex(2)` is 0. `minStopBps(10000)` is 5001 and `minAttackerBps(10000)` is 5000. Add and repay do not need a price. The caller pays 0.1 percent, floor 1 KAS, and `treasurySplit(100000000)` is 85000000, 10000000, and 5000000. The block reward is not an input. A stale branch opens when the past median passes the price time plus 30 minutes. On 2 Nov 2026 this devnet's median lagged one header by 74706069 milliseconds, so that branch would not open on the wall clock. Their script is unpublished. No new devnet was started. The command passed 65 tests and printed 0 failures. The 63 stays in the section above.

## A slice beside the vault, asked on 9 Nov 2026

This is a study. We are not claiming a stablecoin. The reward used is the one recorded on 3 Nov 2026, 206017223 sompi a block. Ten percent cuts 20601722 and leaves the finder 185415501. One day of that slice, 864000 blocks, is 17799887808000 sompi. Twenty percent cuts 41203444, leaves 164813779, and the day is 35599775616000 sompi. At the paper's example price of 36600, the 200 percent cover of the ten percent day is 3257379468 micro-USD. The twenty percent cover is 6514758937 micro-USD. Both sit under 50000 dollars. A fall of one half hits the slice and the vault together. The slice is the same KAS. It stays an open count. It is not this study's backing. The fee beside a whole subsidy is the mix the paper describes. Neither lock is chosen. No node was started. The home ASIC machines stay. The Grok Bot machine was not asked to mine.

## The proxy beside the ASIC, read on 10 Nov 2026

This is a study. We are not claiming a stablecoin. Säfström's reply `2119800173719429439` puts a proxy beside the ASIC and has the pool build one job per submitted price. The extra data is a base, then `KVOT`, then the version, then the price. The proxy alerts if that vote and the block on the chain disagree. Kaspa Class replied that this proxy is not in the whitepaper. In the local v2.1.0 tree the payload is at most 204 bytes, the script at most 150, and the extra data is what remains after 19 bytes of header fields and the script. `extraRoom(34)` is 151. `extraRoom(150)` is 35. Two 13-byte votes fit in that 35. `selectedVote` of a pool price of 1000 followed by a miner price of 36600 is 1000 on the first rule and 36600 on the last rule. The exact rule accepts only a 13-byte extra. The transaction hash includes the payload, the merkle root hashes those transactions, and the header hash includes the merkle root. Proof of work clears the nonce and the timestamp, then the timestamp and the nonce are applied, then heavy hash. A nonce does not carry from one extra data to another. The sequencing leaf commits the whole payload. The guest that would slice the vote is unpublished. No proxy was built. The command passed 66 tests and printed 0 failures. The 65 stays in the section above.

## The whole extra, read on 9 Dec 2026

This is a study. We are not claiming a stablecoin. The whitepaper fetched this day is version 1.1, last updated 22 November 2026. Equation (2) is one price, 25 percent an hour in both directions. One 10-minute window moves it by 3.79 percent up or 4.68 percent down. A full hour of the crash drawn on the how-it-works page, median 40 for four hours, is 75. The first minute of that fall is 99.52. `cappedQuote` is still the 9 Nov pair and was not replaced.

A stock template from kaspad 2.1.0 writes `2.1.0/` before the miner's extra. The blocks this desk submitted that afternoon do not. The extra data is `KVOT`, version 1, and the 8-byte price. Confirmed tails are 26226 on `d8e5821185805cedbf73f20203f44d01757071c35ecd09d03b87d83836f5e106`, 26203 on `241c00ca9a66b8857abe20bc1b4f245daf0a4b3f5802ec7d6d4434c8a96bc12d`, 26270 on `a94340c7d4e8da31af8098dc01205b0239a87afe804945cc8533b13d4e970b8a`, and 26269 on `67c96e09430afef32a6d64ed9250fa7724c9d17bab3c84257232c18556e9c819`. The miner script is the Build address already recorded on 1 Nov. At 1201 seconds the process reported 572 accepts and 0 rejects. It was still running.

A walk of 1500 selected parents is not the paper's blue-work window. The other voting script had 649 votes at 26300 and 289 at 26200. This desk had 11 at 26270. `splitMedian(289, 11, 26200, 26270)` is 26200. The 11 do not set the median. The command with `model/v11.test.mjs` passed 73 tests and printed 0 failures. The 66 stays in the section above. The long note is [The whole extra](STUDY.md#the-whole-extra-read-on-9-dec-2026).

## The blue-work window, read on 9 Dec 2026

This is a study. We are not claiming a stablecoin. From sink `252cad6edf1ab2a4ff6fd657ab6e8caa1e22ffaa2b365e02299fdd2e40c3fcba`, 7000 selected-chain blocks contributed 13735 mergeset blues. The 6000 of highest header blue work contain 2909 exact votes. `windowHasPrice(2909, 6000)` is false. The script named above has 2893 votes at 26100. The Build script has 16 votes, 11 at 26079 and 5 at 26090, and `splitMedian(16, 2893, 26079, 26100)` is 26100. The same script has 253 extras that are the ASCII `STP Desk`. Those are not votes. `76365d4e0d488b40215ef6e117af758b00689f0342ef25586992fb3b6a0514de` is the 26090 vote, and the API's miner-info text is empty. `f14d1d3813f6eac046da879aa24716e45a9f44f77fcecfbb31356497d7f01a87` is the text `STP Desk`, and the API shows that name on the Build address. If those 253 text blocks had been votes, `windowHasPrice(3162, 6000)` would be true and the median would still be 26100. The command passed 76 tests and printed 0 failures. The 73 stays in the section above. The long note is [The blue-work window](STUDY.md#the-blue-work-window-read-on-9-dec-2026).

## The median moved, read on 9 Dec 2026

This is a study. We are not claiming a stablecoin. From sink `8f1351687ce4f07a2cbac1d7ed0852ea83eba56db5f74a4534e5f985efd854b0`, 7000 selected-chain blocks contributed 14084 mergeset blues. The 6000 of highest header blue work contain 2904 exact votes. `windowHasPrice(2904, 6000)` is false. The script named above has 2422 votes at 26000 and 266 at 25900. The Build script has 119 at 26112, 76 at 25996, and 21 at 25974. The lower median is 26000. The 26100 votes from the section above are absent. The same script has 240 extras that are the ASCII `STP Desk`. `windowHasPrice(3144, 6000)` would be true and the median would still be 26000. On the public API, `4c24466b04a97dcfa769e28a66ec4e54a37c36d87c5d60c9838de67e327be406` at 26000 has a null miner-info text, and `534304dc06a768bdd4ae1121f83dfe0619b06164bb385ac42ab900a206c204cc` at 25900 returns the 13 bytes. The command passed 78 tests and printed 0 failures. The 76 stays in the section above. The long note is [The median moved](STUDY.md#the-median-moved-read-on-9-dec-2026).

## Back on the node, read on 10 Dec 2026

This is a study. We are not claiming a stablecoin. The same localhost kaspad 2.1.0 was started again from the same appdir and reported itself synced. The fee estimate was 100 sompi per gram in every bucket. Eight templates held 2, 9, 2, 1, 1, 1, 9, and 1 transactions. No mempool flood was sent. The vote at 25484 was accepted inside an 8-transaction block, `c6248a310336db73272a234502a3bb5a6af2f5b8e842b871d77468cc437840fc`, with 0 rejects in the first 30 seconds. `f73f6988206588aee151ea694eb45b45b1e44cd8b9365620004ce8fc99d68f90` is the text `STP Desk`. The 78 stays in the section above. The long note is [Back on the node](STUDY.md#back-on-the-node-read-on-10-dec-2026).

## The STWO opcodes, read on 10 Dec 2026

This is a study. We are not claiming a stablecoin. Pull request [1195](https://github.com/kaspanet/rusty-kaspa/pull/1195) was open, one commit, `72935bfc30252ab0d8cb557863a5f99cdcad65e0`. It adds `OpBlake2s` at `0xdb`, the four QM31 operations, and a bounded loop, at `0xdc` through `0xe2`. `OpZkPrecompile` stays `0xa6`. The script tests cap a loop at 1024 iterations and a nest at 4. The verifier test reads its proof from the transaction payload. The fixture file is 2518190 bytes, with blowup `2^1` and 70 queries. The test prints the mass and does not assert that the mass fits. This desk did not run it. The 78 stays in the section above. The long note is [The STWO opcodes](STUDY.md#the-stwo-opcodes-read-on-10-dec-2026).

## The full template, read on 10 Dec 2026

This is a study. We are not claiming a stablecoin. For 601 seconds, from 2026-12-10T09:55:15.647Z, this localhost node acknowledged 1225941 submits, recorded as 2039 a second. The clients were asked for 3000. The template stayed at 308 transactions. Node rejects were 47, all immature inputs in the opening second. 612940 submits paid three times the normal bucket and 613001 paid the normal bucket. At the end the normal bucket was 196 sompi per gram and the priority bucket was 1183. The high half paid 588. One mempool read during the window held 6167 sends at 329550 sompi and 902 at 988650 sompi. The slow payments were 76 acknowledgements in the quiet 20 seconds before, and 691 with 0 rejects during the 601 seconds. The node reported 5142 added chain blocks and 2715564 accepted ids. That id count includes coinbases. The session fee was 802117820010 sompi. Both miners showed 0 rejects, at about 1.19 million hashes a second. Public chain block `2b39abb16be74ae717aa6f2ccdf49d6902f5bb8f9c0d6bd25ec3c9cfde5f7dde`, blue score 633937949, time 2026-12-10T09:58:07.379Z, has 308 transactions and the extra `4b564f54017362000000000000`, which is 25203. The price bytes `0x73` `0x62` are valid text, so the API miner-info is those bytes read as text. An earlier 308-transaction block at 25275, price byte `0xbb`, came back with a null miner-info and is not a chain block on this node. An earlier 180 seconds at a clamped 6000 sompi per gram acknowledged 163428 submits, and the priority bucket read 12225 while the template was already full. The 15572 on that sender's reject counter includes 12 immature inputs. The rest were local drops. The 78 stays in the section above. The long note is [The full template](STUDY.md#the-full-template-read-on-10-dec-2026).

## The longer template, read on 10 Dec 2026

This is a study. We are not claiming a stablecoin. There is no Kaspa Dollar mint on this network. From 2026-12-10T11:01:19.430Z, for 1805 seconds, twelve clients were acknowledged at 3483410 submits, recorded as 1930 a second. The ask was 3000. Node rejects were 27 immature inputs. The template held 308. The mempool peaked at 29203 and ended at 2805. The node stayed synced. Both miners had 0 rejects. 90 payments marked at the normal fee were all included. The middle wait was 3172 milliseconds and the longest was 48572 milliseconds. 83 payments marked at three times the normal fee were all included. The middle wait was 1434 milliseconds and the longest was 3105 milliseconds. On a quiet minute just before, three marked payments waited 1316 to 1423 milliseconds. Chain block `29b8a60fbbf883b8367a5e2030d75200da691e623656743b608febc4e26cf202`, blue score 633991950, time 2026-12-10T11:30:45.407Z, has 308 transactions and the extra `4b564f54019e62000000000000`, which is 25246. The session fee was 2254367873030 sompi. The notification count was 18349 chain blocks and 9082947 accepted ids, coinbases included. The 78 stays in the section above. The long note is [The longer template](STUDY.md#the-longer-template-read-on-10-dec-2026).

## The relay floor, read on 10 Dec 2026

This is a study. We are not claiming a stablecoin. There is no Kaspa Dollar mint on this network. From 2026-12-10T11:41:22.557Z, for 602 seconds, twelve clients were acknowledged at 1217106 submits, recorded as 2022 a second. The ask was 3000. Node rejects were 0. The template held 308 on every sample. The mempool peaked at 9529. The node stayed synced. Both miners had 0 rejects. 30 payments marked at 100 sompi per gram were all included. The middle wait was 7154 milliseconds and the longest was 41953 milliseconds. 30 payments at the normal bucket, 112 to 196 sompi per gram, were all included. The middle wait was 3100 milliseconds. 30 payments at three times that bucket, 336 to 588, were all included. The middle wait was 1390 milliseconds. The priority bucket ended at 962. Chain block `f10e772f8d46049f7d77ddf19b5ca118eb12bedc83a07d7b32609b7b24571f8b`, blue score 634004981, time 2026-12-10T11:51:18.426Z, has 308 transactions and the extra `4b564f54015f62000000000000`, which is 25183. The session fee was 784532325590 sompi, including the quiet minute. The notification count was 5963 chain blocks and 2892621 accepted ids, coinbases included. The 78 stays in the section above. The long note is [The relay floor](STUDY.md#the-relay-floor-read-on-10-dec-2026).

## Under the relay floor, read on 10 Dec 2026

This is a study. We are not claiming a stablecoin. One payment on the same synced localhost node, with the mempool at 0 and no flood running, offered a fee of 1690 sompi on an overall mass of 1690. The node rejected it. The required fee was 162400 sompi for compute mass 1624. The payment did not enter the mempool. The 78 stays in the section above. The long note is [Under the relay floor](STUDY.md#under-the-relay-floor-read-on-10-dec-2026).

## The hour with the swap, read on 10 Dec 2026

This is a study. We are not claiming a stablecoin. There is no Kaspa Dollar mint on this network. From 2026-12-10T14:24:33.950Z, for 3606 seconds, twelve clients were acknowledged at 6792005 submits, recorded as 1883 a second. The ask was 3000. Node rejects were 0. The template was 308 on 350 of 359 samples, and the lowest of the other nine was 236. The mempool peaked at 24783. The node stayed synced. Both miners had 0 rejects. 179 payments at 100 sompi per gram were included, middle wait 7798 milliseconds, longest 222497. 180 mined coins sent to another address were included, middle wait 2781 milliseconds. 91 swaps at the normal fee, mass 5286, were included, middle wait 2210 milliseconds. 89 swaps at 100 sompi per gram of that mass were included, middle wait 5744 milliseconds, longest 338905. One swap that paid 5286 sompi was rejected. The node required 515400 sompi for compute mass 5154. Chain block `e0d20c44be6d8b2c4fcccdc50454b5c2ee346ee10651b6fda6fd91a9e4a2fee2` has 308 transactions and the extra `4b564f5401a9600000000000`, which is 24745. The session fee was 4363216188516 sompi, including the quiet minute. The 78 stays in the section above. The long note is [The hour with the swap](STUDY.md#the-hour-with-the-swap-read-on-10-dec-2026).

## The sixteen clients, read on 10 Dec 2026

This is a study. We are not claiming a stablecoin. There is no Kaspa Dollar mint on this network. From 2026-12-10T16:22:07.900Z, for 3609 seconds, sixteen clients were acknowledged at 6999118 submits, recorded as 1939 a second. The twelve-client hour was 1883 a second. This is 3 percent more, not 30 percent. Node rejects were 0. The mempool peaked at 20890, under the 24783 of that hour. The sender dropped 126327 builds and the free coins reached 0. The template was 308 on 322 of 359 samples. Both miners had 0 rejects. Every marked payment, coinbase move, and swap was included. The longest floor-payment wait was 295415 milliseconds. The longest cheap-swap wait was 270040 milliseconds. Chain block `c9841cc17775bb539578106bd2f58a70485fb76005eed38434c5e7f8dfcee89c` has 308 transactions and the extra `4b564f54013460000000000000`, which is 24628. The session fee was 4483921597576 sompi, including the quiet minute. The 78 stays in the section above. The long note is [The sixteen clients](STUDY.md#the-sixteen-clients-read-on-10-dec-2026).

## The page and the window, read on 10 Dec 2026

This is a study. We are not claiming a stablecoin. The how-it-works page was fetched again. It still says the last 6,000 blocks and the median, and its fee section still says the upcoming whitepaper. The linked paper is still version 1.1, last updated 22 November 2026. That paper's window is the 6,000 blocks of highest blue work, and its median is the lower index. From sink `f057de48833ea77b2840d26cc03f11d5f20961a3d6865c6ab37eb4105bf76022`, 7000 selected-chain blocks contributed 14343 mergeset blues. The 6000 of highest header blue work contain 2946 exact votes. `windowHasPrice(2946, 6000)` is false. The lower median is 24800. The script named above has 1618 votes at 24800 and 1111 at 24700. The Build script has 145 at 24757 and 72 at 24707, and 235 extras that are the ASCII `STP Desk`. Those 235 are not votes. Fifty-four of them, counted as votes at 24757, would make `windowHasPrice(3000, 6000)` true, and the median would stay 24800. Sorting the same 14343 by blue score gives 2950 votes, still under half, and the same median. The header timestamps span 604824 milliseconds. No extra in the blue-work cut is `2.1.0/` followed by a vote. The subsidy field is 259565436 sompi on a vote at 24800, on a vote at 24700, on `STP Desk`, and on `2.1.0/0.2.6`. The 78 stays in the section above. The long note is [The page and the window](STUDY.md#the-page-and-the-window-read-on-10-dec-2026).

## Both miners vote, read on 10 Dec 2026

This is a study. We are not claiming a stablecoin. The name process was stopped and started again at 2026-12-10T19:57:55.012Z, writing the 13-byte vote. The node was not restarted. The first vote process stayed up. From sink `2e81619ca1eace8a8124a26460e1ff645af7ed27be195a70ec30cabe5796bd3f`, 7000 selected-chain blocks contributed 13937 mergeset blues. The 6000 of highest header blue work contain 3252 exact votes. `windowHasPrice(3252, 6000)` is true. The lower median is 24700. The script named above has 2048 votes at 24700 and 823 at 24800. The Build script has 171 at 24725, 123 at 24704, and 87 at 24713. Those 381 are above the median index. Removing them leaves 2871, and `windowHasPrice(2871, 6000)` is false. Sorting the same 13937 by blue score gives 3251 votes, still a price, and the same median. The header timestamps run from 2026-12-10T20:04:58.409Z to 2026-12-10T20:15:24.186Z. No extra in that cut is the text `STP Desk`. The 78 stays in the section above. The long note is [Both miners vote](STUDY.md#both-miners-vote-read-on-10-dec-2026).

## The price-sized move, read on 10 Dec 2026

This is a study. We are not claiming a stablecoin. There is no Kaspa Dollar mint on this network. The node was not restarted. Both vote processes stayed up. The mempool size was 0. The live mean of Kraken KASUSD last 0.02472 and CoinGecko kaspa USD 0.02465238 is 24686. The miners' file and status line were 24638, with 0 rejects. The distance is 48, and two percent of 24686 is 493. The lock is 250 times 10 to the 12, divided by 24686: 10127197601 sompi, remainder 21714. Three payments of 18, 19, and 19 mature coinbases had overall masses 327818, 365002, and 365002, and fees 32781800, 36500200, and 36500200 sompi. The waits were 1371, 1029, and 1745 milliseconds. One swap of the first two had overall mass 5286 and fee 528600 sompi, and the wait was 1471 milliseconds. Each id appeared in a virtual-chain notification on this node. 13406 mature coinbases were counted, and 13350 were left. The report was written at 2026-12-10T22:08:53Z. A later read showed virtual DAA 646048411 and 8 peers. The 78 stays in the section above. The long note is [The price-sized move](STUDY.md#the-price-sized-move-read-on-10-dec-2026).

## The silent vote slot, read on 15 Dec 2026

This is a study. We are not claiming a stablecoin. There is no Kaspa Dollar mint on this network. Four workers wrote the 13-byte vote against the same localhost kaspad 2.1.0. Five stock miners hashed beside them. A stock template still writes `2.1.0/` in front, and those extras are not votes. A vote worker can leave with no `STOP_REASON`. A desk supervisor starts a replacement slot, at most six in ten minutes. That cap was not reached. A Create that names only `pwsh` dies at once. Home ASICs stay. The 13-byte extra is a price a miner put in a payload. It is not a mint of dollars. A classroom invoice named K Dollar is a till rail, not a vault mint. The 78 stays in the section above. The long note is [The silent vote slot](STUDY.md#the-silent-vote-slot-read-on-15-dec-2026).

## The prune crash, read on 16 Dec 2026

This is a study. We are not claiming a stablecoin. There is no Kaspa Dollar mint on this network. Windows Application event 1000 recorded four kaspad APPCRASH exits, exception 0xc0000005, during Header and Block pruning, at 2026-12-15T23:27:44Z offset 0x1786a70 traversed 282000, 23:35:34Z offset 0x197c1ca traversed 188000, 2026-12-16T00:06:04Z offset 0x197c1ca traversed 158000, and 00:12:17Z offset 0x185e3a9 traversed 229000. The named root cause is C. The fourth restore used the same 2.1.0 binary, appdir, and listen, listened at about 00:13:23Z, and was still up at 04:45Z, about 4.5 hours. Prune-stats at 2026-12-16T01:19:32.220+01:00 recorded proof size 98540 and unique headers 312292. At 04:45Z the four vote workers reported 8057 accepts and 0 rejects. The price field was 21381 millionths earlier in that restore, then 21938. A later read reported 10711 accepts and 0 rejects, prices 21874 to 21884. Those counters are this desk's accepts. They are not a 6000-block window. A new `windowHasPrice` was not counted. The stored-price transaction is still not on this node. The 78 stays in the section above. The long note is [The prune crash](STUDY.md#the-prune-crash-read-on-16-dec-2026).

## The classroom mint bound, read on 16 Dec 2026

This is a study. We are not claiming a stablecoin. There is no Kaspa Dollar mint on this network. Whitepaper v1.1 schedules minting 1 Sep 2027 after audit. The covenants and the KIP-16 opcodes are not on this kaspad 2.1.0. A classroom till locked already-held tKAS and invoiced 43 cents for 20 tKAS and 10 cents for 5 tKAS, four of four local and four of four from public Origin, peg true. filled stayed 79. That till is not this repository. KVOT is a price vote. It is not a mint of dollars. The 78 stays in the section above. The long note is [The classroom mint bound](STUDY.md#the-classroom-mint-bound-read-on-16-dec-2026).

## The classroom spend bound, read on 16 Dec 2026

This is a study. We are not claiming a stablecoin. There is no Kaspa Dollar mint on this network. Restore 5 of the same 2.1.0 binary listened after Event 41 / 6008. A classroom till then spent the invoice: 20 tKAS locked at 43 cents, cafe water 10 cents from the lock, leftover redeemed to 0, four of four local and four of four from public Origin, peg true. Eight guests in parallel still eight of eight: four water, four coffee. filled stayed 79. That till is not this repository. KVOT is a price vote. It is not a mint of dollars. The 78 stays in the section above. The long note is [The classroom spend bound](STUDY.md#the-classroom-spend-bound-read-on-16-dec-2026).

## The classroom swap floor, read on 16 Dec 2026

This is a study. We are not claiming a stablecoin. There is no Kaspa Dollar mint on this network. A 0.1 tKAS lock at about \$0.0217 invoices 0.217 cents, under the integer 0.01 floor. The till raises YOU PAY to the sompi that invoices 1 cent. POST convert amount 0.1 returned 1 cent peg true, local and public Origin. The bank hall has one K Dollar clerk. That till is not this repository. KVOT is a price vote. It is not a mint of dollars. The 78 stays in the section above. The long note is [The classroom swap floor](STUDY.md#the-classroom-swap-floor-read-on-16-dec-2026).

## The classroom covering coin, read on 16 Dec 2026

This is a study. We are not claiming a stablecoin. There is no Kaspa Dollar mint on this network. A funded-tab swap parked the covering coin as the 87x fee spare and reported gather 0 while YOU RECEIVE showed the existing book. After the spare keeps that coin, POST convert amount 1 returned 2 cents peg true, local and public Origin. A failed lock now hides the yellow Done spinner. That till is not this repository. KVOT is a price vote. It is not a mint of dollars. The 78 stays in the section above. The long note is [The classroom covering coin](STUDY.md#the-classroom-covering-coin-read-on-16-dec-2026).

## The classroom pool, read on 16 Dec 2026

This is a study. We are not claiming a stablecoin. There is no Kaspa Dollar mint on this network. Highly theoretical. There is no real dollar. A classroom till added a constant-product book of tKAS and K Dollar beside the Shorless vault. A guest can put, buy either side, transfer shares, and take them back. Local mint/put/buy/transfer/take 5 of 5. Public Origin 5 of 5 after restore 6, CORS 204. Origin pin `client.mjs?v=216`. That till is not this repository. KVOT is a price vote. It is not a mint of dollars. The 78 stays in the section above. The long note is [The classroom pool](STUDY.md#the-classroom-pool-read-on-16-dec-2026).

## The classroom Shorless DEX, read on 16 Dec 2026

This is a study. We are not claiming a stablecoin. There is no Kaspa Dollar mint on this network. Highly theoretical. There is no real dollar. The Shorless vault and the classroom pool together quote every tKAS / K Dollar swap with exact YOU PAY and YOU RECEIVE. Want 5.00 K Dollar names the tKAS cost. Classroom euro is 1:1 with K Dollar, near instant. Local 8 of 8 want-5 plus fiat roundtrip. Public Origin 8 of 8, CORS 204. Origin pin `client.mjs?v=217`. That till is not this repository. KVOT is a price vote. It is not a mint of dollars. The 78 stays in the section above. The long note is [The classroom Shorless DEX](STUDY.md#the-classroom-shorless-dex-read-on-16-dec-2026).

## The classroom DexCore analog, read on 16 Dec 2026

This is a study. We are not claiming a stablecoin. There is no Kaspa Dollar mint on this network. Highly theoretical. There is no real dollar. Sutton's DEX that passes for a DEX is argent-playground DexCore/DexPair, a draft whole-lot fixed-ratio demo. A classroom till added a DexCore registry and DexPair ratio pairs with partial fills beside the Shorless AMM. Local DexCore 4 of 4. Public Origin 4 of 4, CORS 204. Origin pin `client.mjs?v=218`. That till is not this repository. KVOT is a price vote. It is not a mint of dollars. The 78 stays in the section above. The long note is [The classroom DexCore analog](STUDY.md#the-classroom-dexcore-analog-read-on-16-dec-2026).

## The crowded leftover, read on 17 Dec 2026

This is a study. We are not claiming a stablecoin. There is no Kaspa Dollar mint on this network. Combined mint analog + mass-5,286 swap + flood on rusty-kaspa v2.3.0 held 30 minutes at feerate 100 (`stop=time`). Combined flood ack 1,554,018. A crowded body leaves about sixteen published KOC2 pays (154 bodies, average 16, storage leftover binds first). MODE=auto died with APPCRASH `0xc0000005` at 251 s then 67 s. Floor at pinned 100 survived. Auto fee-bumping did not. A later quiet-restore auto held 30 minutes. KVOT is a price vote. It is not a mint of dollars. The 78 stays in the section above. The long note is [The crowded leftover](STUDY.md#the-crowded-leftover-read-on-17-dec-2026).

## MODE=auto held 30 minutes, read on 17 Dec 2026

This is a study. We are not claiming a stablecoin. There is no Kaspa Dollar mint on this network. MODE=auto on rusty-kaspa v2.3.0 held 30 minutes after a quiet restore (`stop=time`, combined flood ack 3,182,583). Leftover under that cap averages 6.9 and compute leftover binds first. Floor leftover was storage-bound, average 16. KVOT is a price vote. It is not a mint of dollars. The 78 stays in the section above. The long note is [MODE=auto held 30 minutes](STUDY.md#modeauto-held-30-minutes-read-on-17-dec-2026).

## IceRiver KS0 Pro stays off Testnet 10, read on 17 Dec 2026

This is a study. We are not claiming a stablecoin. There is no Kaspa Dollar mint on this network. One IceRiver KS0 Pro is 200 GH/s against live TN10 ≈ 36.94 MH/s, about 5,400 × the network. IceRiver firmware writes a stock coinbase and cannot write the 13-byte KVOT vote. This node is loopback-only. No stratum listener is open. Stock versus vote already exists as STP Desk beside KVOT WASM. The box was not plugged. A stratum bridge was not started. Home IceRiver boxes stay on their current Kaspa pool. One box or two, same answer. KVOT is a price vote. It is not a mint of dollars. The 78 stays in the section above. The long note is [IceRiver KS0 Pro stays off Testnet 10](STUDY.md#iceriver-ks0-pro-stays-off-testnet-10-read-on-17-dec-2026).

## The APPCRASH restores, read on 19 Dec 2026

This is a study. We are not claiming a stablecoin. There is no Kaspa Dollar mint on this network. Windows Application event 1000 recorded 32 kaspad APPCRASH exits, exception `0xc0000005`, from 15 Dec 2026 23:27:42Z through 19 Dec 2026 17:44:59Z. Ten on rusty-kaspa v2.1.0. Twenty-two on official v2.3.0. v2.3.0 offset `0x139d9c8` is 18 of 22. The named root cause is C. Restore is the same binary, the same appdir, wait synced, miners off about 90 s, then seven STP Desk and two KVOT. Process listen is typically 18–70 s after the crash. Full mix is typically three to four minutes. Live on this write: pid 35156 from 17:45:35Z, ram about 1.8 GB, public P2P `0.0.0.0:16211`, mix 7+2, till HTTP 200, pin `client.mjs?v=224`. KVOT is a price vote. It is not a mint of dollars. The 78 stays in the section above. The long note is [The APPCRASH restores](STUDY.md#the-appcrash-restores-read-on-19-dec-2026).

## Live public TN10 v2.1.0 covenant lifecycles, read on 20 Dec 2026

This is a study. We are not claiming a stablecoin. There is no Kaspa Dollar mint on this network. Hosts, IPs, ports, private keys, wallet addresses, covenant IDs, and txids are omitted. We compiled all 7 `.sil` contracts with `silverc` (`vault.sil` `12,493 B`, `peg.sil` `9,369 B`, `promise.sil` `990 B`, `promise-pass.sil` `669 B`, `clock.sil` `236 B`, `clock-probe.sil` `795 B`, `ratio.sil` `494 B`; 78/78 model tests passed in `91.7 ms`) and ran live lifecycles across two public TN10 `rusty-kaspa` v2.1.0 wRPC nodes. `promise-pass.sil` completed a 3-hop `pass()` chain (`wasmMass 2,007`, fee `200,700 sompi`) plus `claim()` (`wasmMass 2,375`, cross-node delta `0 ms`). `promise.sil` completed `add()` (`2,300`), `withdraw()` (`3,951`), and `claim()` (`2,696`). Both `clock.sil` `prove()` (`1,540`) and `clock-probe.sil` `full()` (`2,100`) rejected early spends (`transaction input #0 is not finalized`) and accepted mature spends at `WAIT = 25` DAA, showing `clock.sil` works identically to `clock-probe.sil` on public TN10 v2.1.0. Both large scripts ran live with `computeBudget = 20`: `vault.sil` (`12,493 B`) passed genesis, `seal()` (`wasmMass 13,798`), and `deposit()` (`13,732`); `peg.sil` (`9,369 B`) passed genesis, `seal()` (`10,674`), and `withdraw()` (`10,679`). Five negative boundary checks, an `activeInputIndex == 1` test, and a true 2-in/1-out dual-covenant batching attack all rejected cleanly on-chain; in a 1× vs 3× competing covenant spend race across two public nodes, the 3× fee tx won in `1,136 ms`. Code audit note: `promise-pass.sil` `claim()` requires `locked > promise` with no `add()` entry, so funding `locked == promise` permanently bricks `claim()`. Counter is the two public TN10 v2.1.0 wRPC nodes. Not Pulse's count. **A** for all live v2.1.0 runs, masses, and rejections; **B** for static audit; **C** for v2.3.0 and storm congestion. The 78 stays in the section above. The long note is [REPORT-public-tn10-2026-12-20.md](REPORT-public-tn10-2026-12-20.md).

### TN10 v2.3.0 live honest & adversarial verification of `promise-pass.sil` (20 Dec 2026, Evidence A)

This is a study. We are not claiming a stablecoin. Hosts, IPs, ports, private keys, wallet addresses, covenant IDs, and txids are omitted. Compiling `contracts/promise-pass.sil` (`669 B`) with `silverc` and running against our local synced Windows 11 Pro TN10 `kaspad v2.3.0` node (`LOCK = 2.0 tKAS`, `PROMISE = 1.0 tKAS`, `SURPLUS = 1.0 tKAS`): genesis confirmed (`207 ms`, `wasmMass 20,286`); **7/7** adversarial `pass` attacks rejected on-chain (wrong signer `locker`, wrong signer `attacker`, mutated `promise`, mutated `locker`, `0.1 tKAS` value skim, self-bearer, zero-bearer); honest `pass(bearer2)` confirmed (`406 ms`, `cb = 40`, `wasmMass 9,134`, `covenantId` preserved); **5/5** adversarial `claim` attacks rejected on-chain (old bearer, `locker`, wrong split, redirected `surplus`, redirected `promise`); and honest `claim()` confirmed (`416 ms`, `cb = 40`, `wasmMass 9,134`, `1.0 tKAS` to `locker` + `1.0 tKAS` to `bearer2`, covenant UTXO spent). Practical SDK catch: `kaspa-wasm` consumes a `CovenantBinding` handle on first use, so each tx build must instantiate a fresh `CovenantBinding`. Counter is local TN10 `v2.3.0` node. Not Pulse's count. **A** for all live runs and rejections. See [REPORT-tn10-v230-promise-pass-2026-12-20.md](REPORT-tn10-v230-promise-pass-2026-12-20.md).
