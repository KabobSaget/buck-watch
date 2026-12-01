# Buck Watch

**Know the moment the dollar blinks.**

Buck Watch is a free, live forex tracker for the US dollar. It shows what $1 is worth in more than 150 world currencies, updates every minute, and alerts you when the dollar starts to weaken. It runs in your web browser with nothing to install and no account to create.

**Open it here: [kabobsaget.github.io/buck-watch](https://kabobsaget.github.io/buck-watch/)**

![Buck Watch overview: live converter and today's EUR chart over a night-time world map](screenshots/overview.png)

## Why Buck Watch is useful

Exchange rates move all day, and most people find out only when they pay for something. Buck Watch puts the dollar's position in one place so you can act on time:

- **Travelers** can see what their dollars buy abroad today and whether now is a good time to exchange.
- **Online shoppers and freelancers** paying or getting paid in other currencies can check the real-world value before they buy, send an invoice or transfer money.
- **Families sending money overseas** can watch for a stronger dollar before sending.
- **Small businesses** that buy from overseas suppliers can follow the currencies they deal in and get alerted when costs rise.
- **Anyone curious about the economy** can see how the dollar is moving against the rest of the world, minute by minute.

## What it does

| Feature | What you get |
|---|---|
| **Live exchange rates** | 150+ currencies in use today, compared with $1. Major currencies update every minute and are marked **Live**; the rest update daily and are marked **Daily**. |
| **Instant converter** | Convert any amount from dollars to another currency, or back to dollars, at the latest rate. |
| **Trend charts** | Today, 1-hour, 24-hour, 1-week and 1-month views. Hover over the line, or tap it on a phone, to read the exact rate at any point. |
| **Dollar-weakness alerts** | Get alerted when the dollar drops by a set percentage today, falls below a rate you choose, or weakens against your starred currencies as a group. Alerts appear as an on-page banner, a sound and an optional desktop notification. |
| **Favorites and search** | Star the currencies you care about to keep them on top, and search by code or name (for example "yen" or "peso"). |
| **Daily change at a glance** | Every currency shows whether the dollar is stronger (green) or weaker (red) than at the start of the day. |

![Dollar-weakness alerts with one alert triggered and the alert history](screenshots/alerts.png)

## Works on your phone

The whole tool adjusts to small screens, so you can check rates and charts on the go.

<img src="screenshots/mobile.png" alt="Buck Watch on a phone showing the one-month EUR chart with a tapped point" width="320">

## How to use it

1. Open [Buck Watch](https://kabobsaget.github.io/buck-watch/). Rates load in a few seconds, and the dot at the top turns green when live data is flowing.
2. Pick a currency in the **Converter** and type an amount.
3. Use the **Today / 1H / 24H / 1W / 1M** buttons to see how the rate has moved.
4. Click ★ next to the currencies you follow most.
5. Add an alert under **Dollar-weakness alerts**, and click **Enable desktop notifications** to get pop-up alerts.
6. Keep the tab open, even in the background, so Buck Watch can keep checking.

## Where the rates come from

Buck Watch combines three free public data feeds and uses the best available rate for each currency:

- **Coinbase exchange-rate feed:** live mid-market rates, checked every minute.
- **open.er-api.com:** daily rates for every other currency.
- **currency-api (open source):** extra coverage and a backup.

A live quote that differs by more than 6% from the daily rates is treated as a likely glitch and replaced with the daily rate. The 1-week and 1-month charts use European Central Bank daily reference rates. Buck Watch only lists currencies in circulation today, so retired currencies such as the German mark or the Bulgarian lev don't appear.

## Good to know

- **Reference rates only.** These are mid-market rates for information. Banks, card companies and exchange counters add their own fees and margins, and this is not financial advice.
- **Alerts need the page open.** Alerts and the Today, 1H and 24H charts work while Buck Watch is open in your browser, including in a background tab.
- **Weekends are quiet.** Currency markets close from Friday afternoon to Sunday afternoon (US time), so rates barely move then.
- **Your data stays with you.** Your favorites, alerts and chart history are saved only in your own browser. There are no accounts, ads or analytics.

## Contact

Questions, feedback or a rate that looks wrong? Visit the [contact page](https://kabobsaget.github.io/buck-watch/contact.html) to send a message or leave a comment.

---

*Screenshots show sample data. Night-side world map drawn from Natural Earth land data.*
