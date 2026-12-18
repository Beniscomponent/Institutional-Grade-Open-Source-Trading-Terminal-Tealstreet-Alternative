# Risk controls

[Back to the README](../README.md) · [API key guide](CONNECTIONS.md) · [Troubleshooting](RECOVERY.md#troubleshooting)

Open **Risk** in the trading toolbar. Start by checking the selected trading account. The position cap and daily protection are per account. Market filters and trading breaks span connected accounts in this local profile.

> [!WARNING]
> **Daily protection can place real closing orders immediately.** Keep the app running and connected. A sleeping computer, a disconnected private feed, missing permissions or an exchange rejection can prevent monitoring or closing. No local rule guarantees a fill or a maximum realized loss.

## Daily protection

1. Select the account and wait for fresh wallet and unrealized P&L data.
2. Enter the maximum daily equity loss in USD or as a percentage. Choose a cooldown.
3. Review the wallet reference, current equity and automatic close threshold. Check the immediate-close warning before confirming **Arm daily protection**.
4. Check the status after arming. If the plan is waiting for a feed, restore the connection and verify that monitoring resumes.

**Worked example** — If the wallet reference is $10,000 and the limit is 2%, the budget is $200 and the closing threshold is $9,800. If the wallet still holds $10,000 and unrealized P&L is −$150, current equity is $9,850. Only $50 of the budget remains. At $9,800 or below, arming can trigger closing immediately.

The engine uses the wallet balance when a new plan starts and refreshes the reference on a new UTC day with valid data. It compares the reference with current wallet balance plus unrealized P&L. Changes to the wallet, including transfers, can affect that comparison.

### When the threshold is reached

The terminal blocks new entries for that account, signals local algorithms to stop, attempts order cancellation and sends reduce-only market orders for open derivatives positions. Spot holdings are excluded from automatic liquidation. Cancellation scope varies by connector.

Watch the closing status and verify positions and orders **directly at the exchange**. If a close is unconfirmed, check for fills and outstanding orders before using **Retry close & verification** in Risk. Read-only keys cannot perform these actions. Pending or failed closes can keep entries blocked.

The cooldown starts at the trigger and runs until at least the next UTC day. For example, a 24-hour cooldown triggered at 16:00 UTC lasts until at least 16:00 UTC the following day.

## Position cap

Choose the account, enter a positive whole number under **Maximum open positions**, then select **Save**. **Off** clears the limit.

- With a cap of one, a pending BTC entry can reserve the slot before it fills. A different ETH entry then needs a free slot.
- Adding to an existing position can increase exposure even at the cap. Hedge-mode legs can occupy separate slots.
- Reducing or closing remains available. Spot balances do not occupy slots. Lowering the cap does not automatically close excess positions.
- Wait for positions and orders to finish loading. The terminal needs both to check capacity.

## Market filters and focus

**Top 50** and **Top 100** are mutually exclusive. Each uses global coin rankings across accounts. Several contracts for the same base coin may appear. The filter matches symbols, so unrelated assets with identical tickers can be ambiguous.

The app requests [CoinGecko market-cap rankings](https://docs.coingecko.com/reference/coins-markets) about every 15 minutes when enabled. It sends no account credentials with this request. Without a usable list, or when the last list is at least six hours old, new crypto entries pause until rankings return or you turn off the ranking filter.

**Hide legacy markets** independently excludes stocks, ETFs, indices, commodities and FX. **Market focus** lets you narrow the selection to BTC, ETH or both, and block specific coins. Use the Markets module’s own **Hide Spot** setting for a display-only filter in that module.

Changing these filters leaves existing positions and resting orders in place. A resting order can still fill. Cancellations and reduce-only exits remain available with a working connection.

## Trading breaks and commitments

A **Trading break** pauses new entries across connected accounts. It does not flatten the account. Check existing orders separately.

**Commit to this plan** locks eligible settings for the period shown in the confirmation. Locks survive a normal restart. To review a setup error, open **Risk → Correct a setup mistake**, choose the protection, explain the mistake and start the review. The protection stays active for the ten-minute wait. Return to the review and acknowledge the effect to complete it. A pending automatic close must finish verification first.

These rules run on this installation. They cannot control trading through another app, an exchange website or another device.
