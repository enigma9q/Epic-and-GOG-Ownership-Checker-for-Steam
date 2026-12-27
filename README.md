# Epic and GOG Ownership Checker for Steam

A Tampermonkey userscript that compares your game libraries and shows where you own each game across Steam, SteamGifts, Epic Games Store, GOG, Amazon Games and GG.deals.

> **Version 6.2.0 — SteamGifts integration:** The [standalone SteamGifts Epic & GOG Ownership script](https://github.com/enigma9q/SteamGifts---Epic-and-GoG-ownership) is now integrated here. Use this single script and disable the standalone script to avoid duplicate controls and markers.

## What it does

- Shows ownership badges and edition details on supported game pages and listings.
- Lets you sync libraries from Steam, Epic, GOG, and Amazon Games.
- Stores your library data locally in Tampermonkey, shared by all supported sites.
- SteamGifts giveaways display EPIC and GOG thumbnail badges with exact owned titles and editions; its floating dashboard shows library counts, sync status, purchase metadata, and direct sync-page buttons.
- Quick and full sync are available for Epic and GOG; purchase metadata is updated when the store provides it. GOG's latest order date is shown separately from the latest library title.
- Skips live search suggestions to keep pages responsive; badges still appear on full search result listings.

## Where it works

- **Steam**: game pages, search results, recommendations, and similar games; Steam Community game library for session sync.
- **SteamGifts**: giveaway listings and featured giveaways with ownership markers and the EPIC / GOG dashboard.
- **Epic Games Store and GOG**: browse listings, search results, and game pages.
- **Amazon Games**: collection pages.
- **GG.deals**: game pages, listings, search results, and wishlist.

## Install

Install Tampermonkey, then [install or update the userscript](https://raw.githubusercontent.com/enigma9q/Epic-and-GOG-Ownership-Checker-for-Steam/main/Epic-and-GOG-Ownership-Checker-for-Steam.user.js). Sync controls appear on the Steam ownership menu, Epic Purchases page, GOG My Collection page, and Amazon Games collection page.

Existing users of this script retain their saved libraries and settings. The standalone SteamGifts script has separate userscript-manager storage; if you only used that version, disable it and run a Full Sync for Epic and GOG in the unified script.

## Page settings

Open your userscript manager's menu and select **Ownership checker — page settings**, or open **Page Settings** in the SteamGifts dashboard (also available in the store sync dropdown). Choose which of the following surfaces are enabled:

- Steam Store; Steam Community library / session sync; SteamGifts giveaways
- Epic Games Store; Epic account / purchase sync
- GOG store; GOG account / library sync
- Amazon Games collection; GG.deals

All are enabled by default. Saving reloads the current page; reload other open tabs to apply the change. The userscript-manager settings command remains available on disabled pages so you can re-enable them. Keep the corresponding account / library sync surface enabled when updating a library.

### SteamGifts

Open the bottom-left **EPIC / GOG** launcher to check your shared libraries or refresh markers. The Epic and GOG account buttons open the exact store addresses directly through the userscript manager, rather than relying on SteamGifts hyperlinks. Existing cached ownership markers remain visible on SteamGifts even if the dashboard recommends an update.

## Screenshots

### Owned status

<img width="1144" height="594" alt="image" src="https://github.com/user-attachments/assets/d4799231-80c1-40cb-b6ed-fb4ef7550193" />

<img width="1131" height="797" alt="image" src="https://github.com/user-attachments/assets/3b3b0ec8-85ca-4fa8-8576-938d90e3d94e" />

### Sync menu

<img width="429" height="434" alt="image" src="https://github.com/user-attachments/assets/fc510983-6d6c-4197-b5c0-b9dd5418ae21" />

### Store sync buttons

<img width="1498" height="384" alt="image" src="https://github.com/user-attachments/assets/65807572-56fa-4d4f-912c-7931bd46a6dd" />

<img width="561" height="480" alt="image" src="https://github.com/user-attachments/assets/fc092229-5960-4132-8363-a82cb945e8f8" />

<img width="1014" height="508" alt="image" src="https://github.com/user-attachments/assets/c8bc43fc-34f5-4090-80f5-5c960c9ee080" />

### GG.deals

<img width="1377" height="443" alt="image" src="https://github.com/user-attachments/assets/aa3417fb-d942-4c7e-949f-193723bc200e" />

## Credits

Created by **Theodoros OhYeah, ChatGPT, Codex, and Antigravity**.

Unofficial userscript; not affiliated with Valve, Steam, SteamGifts, Epic Games, GOG, or Amazon.

MIT License. See [LICENSE](LICENSE).
