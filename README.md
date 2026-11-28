# TrueLow Friday — real Black Friday deals, checked today

[![black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/rooneynft/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/rooneynft/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A static deal-finder site of 30 real Black Friday deals, each found and
checked by the agent on 28 Nov 2026 in a deals roundup that names the store
(Yahoo Shopping, CNN Underscored, 9to5Toys, Popular Science, Fox News,
Benzinga/TradingView).

Every deal shows its product, store, sale price, usual price, discount,
store link, check time and source — plus an honest verdict: NEW LOW, STRONG
PRICE, ROUTINE SALE, or INFLATED, with the evidence for it. Four products
are price-checked at more than one store, with a comparison table on the
deal page that marks the lowest price. Search and filters by category,
store and discount all work; sorting by biggest saving, biggest percent
off, or lowest price. No network at runtime: the deals are data in
`app/data.js`, everything loads from the site's own files.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Entry for the [black-friday-deal-finder-01](https://make.fun/bounty/black-friday-deal-finder-01)
bounty on make.fun.
