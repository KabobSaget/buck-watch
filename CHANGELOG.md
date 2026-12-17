# Changelog

Changes to Buck Watch, newest first.

## December 17, 2026 (review)

### Fixed
- "Where the rates come from" on the tracker and in the README now says **four** free feeds instead of three, and names the Frankfurter API as the source of the European Central Bank rates used in the week and month charts.
- Removed the claim that Coinbase's rates are "mid-market". Coinbase's documentation doesn't describe them that way, so the site, README and rate-problem form now call them reference rates.
- The description attached to the link-preview image now matches the photo (banknotes next to a calculator).

### Changed
- README links each rate source to its official documentation.
- The bug-report form no longer suggests out-of-date browser versions.
- The pull request checklist and contributing guide now ask for a CHANGELOG note with every change, and include images in the "increase `VERSION`" rule.
- Commit-message advice in the contributing guide now says "a short command" instead of "present tense", which matches its example.
- Dependabot's settings file links to GitHub's current documentation page.
- Service worker version `bw-v7`, so installed apps pick up the updated pages.

## December 17, 2026

### Changed
- New Buck Watch logo: a green trend line on a dark tile. It now appears in the page header, the browser tab icon, the installed app icon (phones and computers) and the README.
- The opening section on the tracker shows a photo of US dollar, euro and yen banknotes, with a square version on phones.
- The contact page's opening section shows a photo of a US $100 bill beside a desk globe.
- Feature cards use a new matching icon set, and two cards were added: **Quick search** and **Starred favorites**.
- Installed apps pick up the new icon and photos on the next visit, because the offline cache was refreshed (service worker version `bw-v6`).

### Added
- A "Who uses Buck Watch" section near the bottom of the tracker, for travelers, shoppers and freelancers, families sending money, small businesses and anyone curious.
- Link previews: sharing a Buck Watch link on social media or in a chat app now shows a preview image, title and description.

## December 12, 2026

### Changed
- The "see all Pixel Peak Tools projects" link and the "A Pixel Peak Tools project" badge now open the new Pixel Peak Tools home page at [pixelpeaktools.com](https://pixelpeaktools.com/) instead of the GitHub profile.
