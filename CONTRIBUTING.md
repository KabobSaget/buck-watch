# Contributing to Buck Watch

Thanks for helping make Buck Watch better! Bug reports, rate corrections, ideas, wording fixes and code are all welcome, whatever your experience.

Buck Watch is a [Pixel Peak Tools](https://pixelpeaktools.com) project. By taking part, you agree to follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## Ways to help

- **Report a bug:** something broken, confusing or hard to use. [Open a bug report](https://github.com/KabobSaget/buck-watch/issues/new?template=bug_report.yml).
- **Report a wrong or missing rate:** a currency that looks off, is missing, or shouldn't be listed. [Report a rate problem](https://github.com/KabobSaget/buck-watch/issues/new?template=rate_problem.yml).
- **Suggest a feature:** an idea that would make Buck Watch more useful. [Suggest a feature](https://github.com/KabobSaget/buck-watch/issues/new?template=feature_request.yml).
- **Improve the text:** clearer wording, typo fixes or better explanations in the app or the docs.
- **Write code:** fix an open issue or build an agreed feature.

Please search the [existing issues](https://github.com/KabobSaget/buck-watch/issues) first, and add a comment or a 👍 to one that already describes your problem rather than opening a duplicate.

**Found a security problem?** Don't open a public issue. Follow [SECURITY.md](SECURITY.md) to report it privately.

## How the project is put together

Buck Watch has no build step, no framework and no dependencies to install. Each page is a single HTML file with its styles and scripts inside.

| Path | What it is |
|---|---|
| `index.html` | The tracker: converter, charts, alerts, rates table and the world-map background |
| `contact.html` | The contact page: message form and comments |
| `sw.js` | Service worker that makes the app installable and lets it open offline |
| `manifest.webmanifest`, `icons/` | App name, colors and icons for installing on phones and computers |
| `images/` | Logo, photos and the social-media preview image used on the site and in the README |
| `rates-worker/worker.js` | The rate recorder: a Cloudflare Worker that saves rates every 5 minutes and serves the history at `rates.pixelpeaktools.com` |
| `.github/workflows/record-rates.yml` | The backup recorder, which saves rates to the `data` branch when GitHub runs it |
| `.github/dependabot.yml` | Tells Dependabot to keep the GitHub Actions used by the workflows up to date |
| `tools/update-csp.py` | Refreshes the security policy after you edit a script (see below) |
| `screenshots/` | Images used in the README and the app install screens |
| `CHANGELOG.md` | Update notes for every change, newest first |
| `CNAME` | The custom domain for GitHub Pages; please don't change it |

## Running Buck Watch on your computer

You need [Git](https://git-scm.com/) and [Python 3](https://www.python.org/) (only for its built-in web server).

```sh
git clone https://github.com/KabobSaget/buck-watch.git
cd buck-watch
python3 -m http.server 8000
```

Then open **http://localhost:8000** in your browser. Use the local web server rather than double-clicking `index.html`: the service worker and some data requests only work over `http://localhost` or `https://`.

The contact form only sends messages from the live site, and comments load only on the live site, so test those parts there after your change is published.

## Making a change

1. **Fork** the repository and create a branch with a short, descriptive name, such as `fix-chart-tooltip` or `add-cad-alert-preset`.
2. **Make your change.** Keep each pull request focused on one fix or feature.
3. **Refresh the security policy** if you edited anything inside a `<script>` tag (see below).
4. **Test it** with the checklist below.
5. **Add a note to `CHANGELOG.md`** under today's date that says what changed, in plain words.
6. **Open a pull request** and fill in the template.

### Important: refresh the security policy after editing a script

Each page has a Content-Security-Policy that lists the exact fingerprint (hash) of every inline `<script>`. If a script changes by even one character and the policy isn't updated, the browser blocks that script and the page stops working, often with no visible error.

After editing any `<script>` block, run:

```sh
python3 tools/update-csp.py
```

If your change makes the app talk to a new website, add that site to `connect-src` in the page's policy too.

### Other things to keep in mind

- **Plain HTML, CSS and JavaScript only.** No frameworks, build tools or package installs.
- **No trackers, ads or analytics,** and no third-party scripts unless they're essential and discussed in an issue first.
- **New data sources** must be free, need no API key, allow requests from browsers (CORS), and have terms that allow this use. Credit them in the README and on the page if their terms require it.
- **Treat outside data as text, never as HTML.** Use `textContent`, or pass values through the `esc()` helper before adding them to HTML.
- **Currency list:** Buck Watch lists only currencies in circulation today (ISO 4217's current list). If a currency is added or retired, update the `ACTIVE` list in `index.html`, `rates-worker/worker.js` and `.github/workflows/record-rates.yml`, and link to the official source in your pull request.
- **Cached files:** if you change a file the service worker saves for offline use (the pages, manifest, icons or images), increase `VERSION` in `sw.js` (for example from `bw-v7` to `bw-v8`) so installed apps pick up the change.
- **Accessibility:** keep labels on every control, keyboard access, visible focus outlines, readable contrast, and tap targets at least 44 pixels tall. Respect the reduced-motion setting.
- **Writing style:** short, plain sentences in US English, sentence-case labels, and no jargon where an everyday word works.

### Testing checklist

Before opening a pull request, check that:

- [ ] The page loads with no errors in the browser's developer console (F12, then the **Console** tab).
- [ ] Rates load, and the status dot at the top turns green.
- [ ] The converter, all five chart ranges, chart readouts, search, stars and alerts still work.
- [ ] The layout looks right on a phone-sized window (about 360 pixels wide) and on a desktop, with no sideways scrolling.
- [ ] `python3 tools/update-csp.py` reports every page as up to date.
- [ ] Any new text reads clearly and has no typos.

## Commit messages and pull requests

- Write commit messages as a short command that says what the change does, such as "Fix tooltip position on narrow screens".
- In the pull request, explain what changed and why, link the issue it fixes (for example `Fixes #12`), and add before-and-after screenshots for anything visual.
- The maintainer may ask for changes. That's a normal part of the process, not a judgment of your work.

## License

Buck Watch is released under the [Apache License 2.0](LICENSE). By submitting a contribution, you agree that it is licensed under the same terms, as described in section 5 of the license, and that you have the right to submit it. Please don't include code, images or data copied from sources whose license doesn't allow this.

## Questions

Not sure where to start, or want to discuss an idea before working on it? Open a [feature request](https://github.com/KabobSaget/buck-watch/issues/new?template=feature_request.yml) or use the [contact page](https://buckwatch.pixelpeaktools.com/contact.html).
