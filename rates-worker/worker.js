/*
 * Buck Watch rate recorder: a Cloudflare Worker.
 *
 * Every 5 minutes (Cron Trigger) it saves the latest US dollar exchange rates from Coinbase
 * into a D1 database, so Buck Watch can fill its charts for the time the app was closed.
 * It also serves that history to the app:
 *
 *   GET /hourly.json   one snapshot per hour of every currency, last 50 hours
 *   GET /c/EUR.json    one currency: 5-minute readings for 26 hours ("i") and
 *                      30-minute readings for 8 days ("w"), as [unix seconds, rate]
 *   GET /status.json   when it last recorded, and how many currencies
 *
 * Setup: create a D1 database, bind it to this Worker as DB, and add the Cron Trigger
 * "*" + "/5 * * * *". The tables are created automatically. See rates-worker/README.md.
 *
 * Part of Buck Watch: https://github.com/KabobSaget/buck-watch (Apache License 2.0)
 */

// Currencies in circulation today (the same list the app uses)
const ACTIVE = new Set('AED AFN ALL AMD AOA ARS AUD AWG AZN BAM BBD BDT BHD BIF BMD BND BOB BRL BSD BTN BWP BYN BZD CAD CDF CHF CLP CNY COP CRC CUP CVE CZK DJF DKK DOP DZD EGP ERN ETB EUR FJD FKP GBP GEL GHS GIP GMD GNF GTQ GYD HKD HNL HTG HUF IDR ILS INR IQD IRR ISK JMD JOD JPY KES KGS KHR KMF KPW KRW KWD KYD KZT LAK LBP LKR LRD LSL LYD MAD MDL MGA MKD MMK MNT MOP MRU MUR MVR MWK MXN MYR MZN NAD NGN NIO NOK NPR NZD OMR PAB PEN PGK PHP PKR PLN PYG QAR RON RSD RUB RWF SAR SBD SCR SDG SEK SGD SHP SLE SOS SRD SSP STN SYP SZL THB TJS TMT TND TOP TRY TTD TWD TZS UAH UGX UYU UZS VES VND VUV WST XAF XCD XCG XOF XPF YER ZAR ZMW ZWG'.split(' '));

const KEEP_5MIN = 50 * 3600;     // seconds of 5-minute snapshots to keep
const KEEP_30MIN = 8 * 86400;    // seconds of 30-minute snapshots to keep
const MAX_SWING = 0.06;          // skip a live quote more than 6% away from the daily rate

const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS snaps (t INTEGER PRIMARY KEY, h INTEGER NOT NULL DEFAULT 0, r TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS week (t INTEGER PRIMARY KEY, r TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, t INTEGER NOT NULL, v TEXT NOT NULL)',
];

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
};

async function getJSON(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'buck-watch-rate-recorder (+https://github.com/KabobSaget/buck-watch)', Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return res.json();
}

async function ensureSchema(db) {
  await db.batch(SCHEMA.map((sql) => db.prepare(sql)));
}

// Daily reference rates for the 6% check, refreshed at most once an hour
async function referenceRates(db, now) {
  const row = await db.prepare('SELECT t, v FROM meta WHERE k = ?').bind('ref').first();
  if (row && now - row.t < 3600) return JSON.parse(row.v);
  try {
    const d = await getJSON('https://open.er-api.com/v6/latest/USD');
    if (d.result === 'success' && d.rates) {
      await db.prepare('INSERT OR REPLACE INTO meta (k, t, v) VALUES (?, ?, ?)').bind('ref', now, JSON.stringify(d.rates)).run();
      return d.rates;
    }
  } catch (e) {
    console.log('Reference rates unavailable: ' + e.message);
  }
  return row ? JSON.parse(row.v) : {};
}

export async function record(env, nowMs = Date.now()) {
  const db = env.DB;
  const now = Math.floor(nowMs / 1000);
  await ensureSchema(db);
  const [cb, ref] = await Promise.all([
    getJSON('https://api.coinbase.com/v2/exchange-rates?currency=USD'),
    referenceRates(db, now),
  ]);

  const snap = {};
  let held = 0;
  for (const [code, value] of Object.entries((cb.data && cb.data.rates) || {})) {
    const n = Number(value);
    if (!ACTIVE.has(code) || !Number.isFinite(n) || n <= 0) continue;
    const daily = Number(ref[code]);
    if (daily > 0 && Math.abs(n / daily - 1) > MAX_SWING) { held++; continue; }
    snap[code] = +n.toPrecision(7);
  }
  const count = Object.keys(snap).length;
  if (count < 30) throw new Error(`Only ${count} usable rates, nothing saved`);

  const json = JSON.stringify(snap);
  const lastHour = await db.prepare('SELECT MAX(t) AS t FROM snaps WHERE h = 1').first();
  const lastWeek = await db.prepare('SELECT MAX(t) AS t FROM week').first();
  const newHour = !lastHour || lastHour.t == null || Math.floor(lastHour.t / 3600) !== Math.floor(now / 3600);
  const statements = [
    db.prepare('INSERT OR REPLACE INTO snaps (t, h, r) VALUES (?, ?, ?)').bind(now, newHour ? 1 : 0, json),
    db.prepare('DELETE FROM snaps WHERE t < ?').bind(now - KEEP_5MIN),
    db.prepare('DELETE FROM week WHERE t < ?').bind(now - KEEP_30MIN),
    db.prepare('INSERT OR REPLACE INTO meta (k, t, v) VALUES (?, ?, ?)').bind('status', now, JSON.stringify({ currencies: count, held })),
  ];
  if (!lastWeek || lastWeek.t == null || now - lastWeek.t >= 29 * 60) {
    statements.push(db.prepare('INSERT OR REPLACE INTO week (t, r) VALUES (?, ?)').bind(now, json));
  }
  await db.batch(statements);
  console.log(`Recorded ${count} currencies` + (held ? `, held back ${held} doubtful ${held === 1 ? 'quote' : 'quotes'}` : ''));
  return { count, held };
}

function reply(body, status = 200, maxAge = 60) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': status === 200 ? `public, max-age=${maxAge}` : 'no-store' },
  });
}

async function route(url, env) {
  const db = env.DB;
  const now = Math.floor(Date.now() / 1000);
  const path = url.pathname;

  if (path === '/' || path === '') {
    return new Response('Buck Watch rate recorder. Try /status.json, /hourly.json or /c/EUR.json\n', {
      headers: { ...CORS, 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  if (path === '/status.json') {
    const row = await db.prepare('SELECT t, v FROM meta WHERE k = ?').bind('status').first();
    if (!row) return reply({ v: 1, updated: null, message: 'No readings yet' }, 200, 30);
    return reply({ v: 1, updated: row.t, ...JSON.parse(row.v) }, 200, 30);
  }

  if (path === '/hourly.json') {
    const { results } = await db.prepare('SELECT t, r FROM snaps WHERE t >= ? AND h = 1 ORDER BY t').bind(now - KEEP_5MIN).all();
    const out = { v: 1, t: [], r: {} };
    results.forEach((row, k) => {
      out.t.push(row.t);
      const snap = JSON.parse(row.r);
      for (const code of Object.keys(snap)) {
        if (!out.r[code]) out.r[code] = new Array(k).fill(null);
      }
      for (const code of Object.keys(out.r)) out.r[code].push(snap[code] ?? null);
    });
    out.updated = out.t.length ? out.t[out.t.length - 1] : null;
    return reply(out, 200, 120);
  }

  const m = path.match(/^\/c\/([A-Z]{3})\.json$/);
  if (m && ACTIVE.has(m[1])) {
    const key = '$.' + m[1];
    const series = async (table, since) => {
      const { results } = await db.prepare(`SELECT t, json_extract(r, ?) AS v FROM ${table} WHERE t >= ? ORDER BY t`).bind(key, since).all();
      return results.filter((row) => typeof row.v === 'number').map((row) => [row.t, row.v]);
    };
    const [i, w] = await Promise.all([series('snaps', now - 26 * 3600), series('week', now - KEEP_30MIN)]);
    if (!i.length && !w.length) return reply({ v: 1, error: 'No readings for this currency yet' }, 404);
    return reply({ v: 1, c: m[1], i, w, updated: i.length ? i[i.length - 1][0] : w[w.length - 1][0] }, 200, 60);
  }

  return reply({ v: 1, error: 'Not found' }, 404);
}

export default {
  async scheduled(controller, env, ctx) {
    ctx.waitUntil(record(env));
  },

  async fetch(request, env, ctx) {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    if (request.method !== 'GET' && request.method !== 'HEAD') return reply({ v: 1, error: 'Method not allowed' }, 405);
    const url = new URL(request.url);
    const cache = typeof caches !== 'undefined' ? caches.default : null;
    const cacheKey = new Request(url.origin + url.pathname, { method: 'GET' });
    if (cache) {
      const hit = await cache.match(cacheKey);
      if (hit) return hit;
    }
    let res;
    try {
      res = await route(url, env);
    } catch (e) {
      if (/no such table/i.test(String(e && e.message))) {
        await ensureSchema(env.DB);
        res = await route(url, env);
      } else {
        console.log('Request failed: ' + (e && e.message));
        return reply({ v: 1, error: 'Temporarily unavailable' }, 503);
      }
    }
    if (cache && res.status === 200) ctx.waitUntil(cache.put(cacheKey, res.clone()));
    return res;
  },
};
