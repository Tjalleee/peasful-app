# On every device

There is one Peasful, and it runs everywhere. It is a web app that people can install, so we don't have to build and maintain six apps.

## Works without a store

| Device | How to install |
| --- | --- |
| iPhone and iPad | Safari, Share, Add to Home Screen |
| Android | Browser menu, Install or Add to Home screen |
| Mac | Safari: File, Add to Dock (macOS Sonoma or newer). Chrome or Edge: install icon |
| Windows | Edge or Chrome: install icon |
| Linux and Chromebook | Chrome, Chromium or Edge: install icon. Firefox: as a bookmark |

The screen "Put Peasful on your device" shows the right steps first. None of this has been tested on real devices yet, only in Chrome at phone and tablet size.

## Small app, a lot of food

The whole app is smaller than one photo. The free library opens recipes from Wikibooks when someone asks for them, and people can keep the ones they like for offline use.

- **Free content opens inside the app.** The licence allows it, and we show the source and licence.
- **Other websites open in the browser.** Most recipes elsewhere are protected by copyright, many sites refuse to be shown inside another app, and their trackers would come along.
- **Links are checked every week.** The check fails when a page is gone, no longer secure, or sends people to another website. It can't tell whether a website has bad intentions, so a person approves every new link.

## In the stores, later

| Store | Cost | What it takes |
| --- | --- | --- |
| Microsoft Store | Check the current terms | A package made with PWABuilder |
| Google Play | One-time fee | A package made with PWABuilder or Bubblewrap, and a small file on our web address |
| Apple App Store | $99 a year | A real app around the web app. Apple refuses apps that are only a website, so this needs extra work |

First we need a fixed web address, because the store versions are tied to it. A store version is mainly useful for being found.
