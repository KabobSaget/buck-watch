# Buck Watch rate recorder (Cloudflare Worker)

This Worker saves the US dollar exchange rates every 5 minutes, around the clock, so Buck Watch can fill its charts for the time the app was closed. It runs on Cloudflare's free plan and serves the history at `https://rates.pixelpeaktools.com`.

| Address | What it returns |
|---|---|
| `/status.json` | When it last saved rates, and how many currencies |
| `/hourly.json` | One reading per hour for every currency, last 50 hours (used for each day's opening rate) |
| `/c/EUR.json` | One currency: 5-minute readings for 26 hours (`i`) and 30-minute readings for 8 days (`w`) |

Every reading comes from Coinbase's public exchange-rate feed. A quote more than 6% away from ExchangeRate-API's daily rate is skipped as a likely glitch.

## Setup (about 10 minutes, all in the Cloudflare dashboard)

Sign in at [dash.cloudflare.com](https://dash.cloudflare.com) with the account that manages pixelpeaktools.com. Button names can differ slightly as Cloudflare updates its dashboard.

**1. Create the database**
1. In the left menu, open **Storage & databases → D1 SQL database**.
2. Click **Create Database**, name it `buck-watch-rates`, and click **Create**.

**2. Create the Worker**
1. In the left menu, open **Workers & Pages** and click **Create application**.
2. Choose **Start with Hello World!**, name it `buck-watch-rates`, and click **Deploy**.
3. On the next page, click **Edit code**. Select all of the sample code, delete it, paste in everything from `worker.js` in this folder, and click **Deploy**.

**3. Connect the database**
1. Go back to the Worker's page (**Workers & Pages → buck-watch-rates**), click the **Settings** tab, and find the **Bindings** section.
2. Click **Add binding**, choose **D1 database**, and click **Add binding**.
3. In the name box (labeled **Variable name** or **Name**), type `DB` in capital letters. Choose `buck-watch-rates` from the list, then click **Add binding**.
4. The **Bindings** section should now show **D1 database · DB · buck-watch-rates**.

**4. Run it every 5 minutes**
1. On the Worker's **Settings** tab, scroll to **Trigger events → Cron triggers** and click **+ Add**.
2. Enter the schedule `*/5 * * * *` (every 5 minutes) and save. The section should show **Runs: Every 5 minutes**. Refresh the page if it still says "No cron triggers configured"; a new schedule can take a few minutes to start.

**5. Give it its web address**
1. On the Worker's page, click the **Domains** tab along the top (some layouts show it as **Settings → Domains & Routes**), click **Add**, and choose **Custom Domain**.
2. Type `rates.pixelpeaktools.com` and click **Add Custom Domain**. Cloudflare creates the DNS record and security certificate automatically. If your browser says the site can't be reached at first, it may be remembering the old "doesn't exist" answer for up to 30 minutes.

**6. Check it**
Wait about 15 minutes, then open [rates.pixelpeaktools.com/status.json](https://rates.pixelpeaktools.com/status.json). You should see an `updated` number and about 145 currencies. If it says "No readings yet", wait another 5 minutes and refresh.

## Updating the code

Open the Worker in the dashboard, click **Edit code**, paste in the new `worker.js`, and click **Deploy**. The saved readings are kept. The tables are created automatically, so there is no database setup to repeat.

## Free-plan limits

Cloudflare's free plan allows 100,000 Worker requests per day, 5 million D1 rows read per day and 100,000 rows written per day. This recorder writes fewer than 2,000 rows a day, and each chart request reads at most a few hundred rows. Responses are cached for one to two minutes to keep requests low.
