# Backlog

## Steam session library sync: verify profile and support current Games page

- Before syncing from a Steam profile page, ask whether it belongs to the signed-in user.
- If confirmed, save that profile's SteamID locally and show the session-sync control only on that profile in later visits.
- If the profile is not the user's own, do not sync it through the signed-in-session method. Keep Steam Web API sync behavior separate; it can use public profile data as Steam permits.
- Update the session scraper for Steam's current profile Games page. The attached All Games page uses the newer SSR layout and `tab=all` links; it has no `#games_list_rows`, `.gameListRow`, or `[data-appid]` nodes, which explains the current “Open the All Games list” error.
- Validate the updated library sync against the user's owned games, including **Cities: Skylines** and the original **Death Stranding**. Handle the Steam “Death Stranding Collection” card carefully so matching the first game does not accidentally mark a different game or sequel as owned.

### Acceptance criteria

- First-time session sync asks for confirmation and remembers the confirmed SteamID.
- Session sync is unavailable on a different profile unless the user confirms that profile.
- The confirmed profile's All Games list syncs without the old-markup error and includes games loaded as the list expands.
- The sync identifies Cities: Skylines and the original Death Stranding as owned, without confusing Death Stranding 2 or unrelated collection entries.
- Steam Web API sync continues to use its configured API key and profile as it does now.
