<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/logo-dark.png">
    <img src="images/logo-light.png" alt="Buck Watch" width="380">
  </picture>
</h1>

**Know the moment the dollar blinks.**

[![License: Apache 2.0](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](LICENSE)

Buck Watch is a free, live forex tracker for the US dollar. It shows what $1 is worth in more than 150 world currencies, updates every minute, and alerts you when the dollar starts to weaken. It runs in your web browser with nothing to install and no account to create.

**Open it here: [buckwatch.pixelpeaktools.com](https://buckwatch.pixelpeaktools.com/)**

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
| **Live exchange rates** | 150+ currencies in use today, compared with $1. Most update every minute and are marked **Live**; the rest update daily and are marked **Daily**. |
| **Instant converter** | Convert any amount from dollars to another currency, or back to dollars, at the latest rate. |
| **Trend charts** | Today, 1-hour, 24-hour, 1-week and 1-month views. Hover over the line, or tap it on a phone, to read the exact rate at any point. |
| **Fills in while you're away** | A recorder saves the rates while Buck Watch is closed, so the charts fill in when you reopen it, and any alerts that triggered while it was closed are listed for you. |
| **Dollar-weakness alerts** | Get alerted when the dollar drops by a set percentage today, falls below a rate you choose, or weakens against your starred currencies as a group. Alerts appear as an on-page banner, a sound and an optional desktop notification. |
| **Favorites and search** | Star the currencies you care about to keep them on top, and search by code or name (for example "yen" or "peso"). |
| **Daily change at a glance** | Every currency shows whether the dollar is stronger (green) or weaker (red) than at the start of the day. |

![Dollar-weakness alerts with one alert triggered and the alert history](screenshots/alerts.png)

## Works on your phone

The whole tool adjusts to small screens, so you can check rates and charts on the go.

<img src="screenshots/mobile.png" alt="Buck Watch on a phone showing the one-month EUR chart with a tapped point" width="320">

## How to use it

1. Open [Buck Watch](https://buckwatch.pixelpeaktools.com/). Rates load in a few seconds, and the dot at the top turns green when live data is flowing.
2. Pick a currency in the **Converter** and type an amount.
3. Use the **Today / 1H / 24H / 1W / 1M** buttons to see how the rate has moved.
4. Click ★ next to the currencies you follow most.
5. Add an alert under **Dollar-weakness alerts**, and click **Enable desktop notifications** to get pop-up alerts.
6. Keep the tab open, even in the background, so Buck Watch can keep checking.

## Where the rates come from

Buck Watch combines four free public data feeds and uses the best available rate for each currency:

- **[Coinbase exchange-rate feed](https://docs.cdp.coinbase.com/coinbase-app/track-apis/exchange-rates):** live rates, checked every minute.
- **[ExchangeRate-API](https://www.exchangerate-api.com/docs/free) (open access):** daily rates for any other currency.
- **[currency-api](https://github.com/fawazahmed0/exchange-api) (open source):** extra coverage, a backup, and daily history for the week and month charts.
- **[Frankfurter API](https://frankfurter.dev/v1/):** European Central Bank reference rates for the week and month charts, where available.

A live quote that differs by more than 6% from the daily rates is treated as a likely glitch and replaced with the daily rate. Buck Watch only lists currencies in circulation today, so retired currencies such as the German mark or the Bulgarian lev don't appear.

## Good to know

- **Reference rates only.** These rates are for information. Banks, card companies and exchange counters add their own fees and margins, and this is not financial advice.
- **Pop-up alerts need the app open.** Banners, sounds and desktop notifications appear while Buck Watch is open, including in a background tab. Alerts that trigger while it's closed are listed in Alert history when you come back.
- **Weekends are quiet.** Currency markets close from Friday afternoon to Sunday afternoon (US time), so rates barely move then.
- **Your data stays with you.** Your favorites, alerts and chart history are saved only in your own browser. There are no accounts, ads or analytics.

## How the history recorder works

A small [Cloudflare Worker](rates-worker/) saves the latest rates every 5 minutes, around the clock, at `rates.pixelpeaktools.com`. It keeps 50 hours of 5-minute readings and 8 days of 30-minute readings in a Cloudflare D1 database, skips any live quote that's more than 6% away from the daily rate, and serves the history to the app. It runs on Cloudflare's free plan. Setup steps are in [`rates-worker/README.md`](rates-worker/README.md).

An older GitHub Action ([`.github/workflows/record-rates.yml`](.github/workflows/record-rates.yml)) also saves readings to the `data` branch, and the app reads it as a backup. GitHub runs scheduled workflows on a best-effort basis, so its readings can be hours apart.

## Contributing

Bug reports, rate corrections, ideas and code are all welcome. Read the [contributing guide](CONTRIBUTING.md) to get started, then [open an issue](https://github.com/KabobSaget/buck-watch/issues/new/choose) with one of the forms:

- **Bug report:** something is broken, wrong or hard to use
- **Wrong or missing rate:** a rate looks off, or a currency is missing or retired
- **Feature request:** an idea that would make Buck Watch more useful

Please follow the [Code of Conduct](CODE_OF_CONDUCT.md). To report a security problem privately, see the [security policy](SECURITY.md).

## Contact

Questions, feedback or a rate that looks wrong? Visit the [contact page](https://buckwatch.pixelpeaktools.com/contact.html) to send a message or leave a comment.

## License

Buck Watch is open source under the [Apache License 2.0](LICENSE). You're free to use, change and share it, including commercially, as long as you keep the copyright and license notices. See [NOTICE](NOTICE) for credits to the data services, fonts and map data the app uses, each of which has its own terms.

---

*Screenshots show sample data. Night-side world map drawn from Natural Earth land data.*
