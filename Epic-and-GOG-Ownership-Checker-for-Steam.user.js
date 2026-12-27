// ==UserScript==
// @name         Epic and GOG Ownership Checker for Steam
// @namespace    https://steam-multi-ownership.local/
// @version      6.2.3
// @author       Theodoros OhYeah (enigma9q), ChatGPT, Codex & Antigravity
// @description  Shows cross-store game ownership on Steam, SteamGifts, Epic, GOG, Amazon Games and GG.deals
// @match        https://store.steampowered.com/*
// @match        https://www.steamgifts.com/*
// @match        https://steamgifts.com/*
// @match        https://steamcommunity.com/my/games/*
// @match        https://steamcommunity.com/profiles/*/games/*
// @match        https://steamcommunity.com/id/*/games/*
// @match        https://accounts.epicgames.com/account/*
// @match        https://www.epicgames.com/account/*
// @match        https://store.epicgames.com/*
// @match        https://www.gog.com/*
// @match        https://gog.com/*
// @match        https://embed.gog.com/*
// @match        https://gg.deals/*
// @match        https://www.gg.deals/*
// @match        https://luna.amazon.com.be/claims/my-collection*
// @match        https://luna.amazon.com/claims/my-collection*
// @match        https://luna.amazon.ca/claims/my-collection*
// @match        https://luna.amazon.co.uk/claims/my-collection*
// @match        https://luna.amazon.de/claims/my-collection*
// @match        https://luna.amazon.fr/claims/my-collection*
// @match        https://luna.amazon.it/claims/my-collection*
// @match        https://luna.amazon.es/claims/my-collection*
// @match        https://luna.amazon.nl/claims/my-collection*
// @match        https://luna.amazon.pl/claims/my-collection*
// @match        https://luna.amazon.se/claims/my-collection*
// @match        https://gaming.amazon.com/claims/my-collection*
// @include      /^https:\/\/luna\.amazon\.(?:com(?:\.[a-z]{2})?|co\.[a-z]{2}|[a-z]{2,3})\/claims\/my-collection\/?(?:\?.*)?$/i
// @include      /^https:\/\/gaming\.amazon\.(?:com(?:\.[a-z]{2})?|co\.[a-z]{2}|[a-z]{2,3})\/claims\/my-collection\/?(?:\?.*)?$/i
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @grant        GM_registerMenuCommand
// @grant        GM_openInTab
// @connect      api.steampowered.com
// @connect      accounts.epicgames.com
// @connect      www.epicgames.com
// @connect      embed.gog.com
// @connect      www.gog.com
// @connect      gog.com
// @updateURL     https://raw.githubusercontent.com/enigma9q/Epic-and-GOG-Ownership-Checker-for-Steam/main/Epic-and-GOG-Ownership-Checker-for-Steam.user.js
// @downloadURL   https://raw.githubusercontent.com/enigma9q/Epic-and-GOG-Ownership-Checker-for-Steam/main/Epic-and-GOG-Ownership-Checker-for-Steam.user.js
// @run-at       document-idle
// ==/UserScript==

(function () {
    'use strict';

    const EPIC_LIBRARY_KEY = 'epicOwnershipLibrary';
    const EPIC_SUPPLEMENTAL_KEY = 'epicOwnershipSupplementalLibrary';
    const EPIC_REDEMPTIONS_URL = 'https://accounts.epicgames.com/account/transactions/code-redemptions';
    const EPIC_SYNC_TIME_KEY = 'epicOwnershipSyncTime';
    const GOG_LIBRARY_KEY = 'gogOwnershipLibrary';
    const GOG_SYNC_TIME_KEY = 'gogOwnershipSyncTime';
    const AMAZON_LIBRARY_KEY = 'amazonGamesOwnershipLibrary';
    const AMAZON_SYNC_TIME_KEY = 'amazonGamesOwnershipSyncTime';
    const AMAZON_REGION_KEY = 'amazonGamesOwnershipRegion';
    const STEAM_LIBRARY_KEY = 'steamOwnershipLibrary';
    const STEAM_SYNC_TIME_KEY = 'steamOwnershipSyncTime';
    const STEAM_SYNC_MODE_KEY = 'steamOwnershipSyncMode';
    const STEAM_API_KEY_KEY = 'steamOwnershipApiKey';
    const STEAM_ID_KEY = 'steamOwnershipSteamId';
    const STEAM_API_LAST_REQUEST_KEY = 'steamOwnershipApiLastRequest';

    const EPIC_LAST_PURCHASE_KEY = 'epicOwnershipLastPurchase';
    const GOG_LAST_PURCHASE_KEY = 'gogOwnershipLastPurchase';
    const PAGE_SETTINGS_KEY = 'ownershipEnabledPages';

    const CACHE_DURATION = 7 * 24 * 60 * 60 * 1000;

    const EPIC_TRANSACTIONS_URL =
        'https://accounts.epicgames.com/account/transactions/purchases';

    const EPIC_API_URL =
        'https://accounts.epicgames.com/account/v2/payment/ajaxGetOrderHistory';

    const GOG_LIBRARY_URL = 'https://www.gog.com/account';
    const AMAZON_REGIONS = [
        { id: 'be', label: 'Belgium', origin: 'https://luna.amazon.com.be' },
        { id: 'us', label: 'United States', origin: 'https://luna.amazon.com' },
        { id: 'ca', label: 'Canada', origin: 'https://luna.amazon.ca' },
        { id: 'uk', label: 'United Kingdom', origin: 'https://luna.amazon.co.uk' },
        { id: 'de', label: 'Germany', origin: 'https://luna.amazon.de' },
        { id: 'fr', label: 'France', origin: 'https://luna.amazon.fr' },
        { id: 'it', label: 'Italy', origin: 'https://luna.amazon.it' },
        { id: 'es', label: 'Spain / Portugal', origin: 'https://luna.amazon.es' },
        { id: 'nl', label: 'Netherlands', origin: 'https://luna.amazon.nl' },
        { id: 'pl', label: 'Poland', origin: 'https://luna.amazon.pl' },
        { id: 'se', label: 'Sweden', origin: 'https://luna.amazon.se' },
        { id: 'gaming', label: 'Amazon Games (gaming.amazon.com)', origin: 'https://gaming.amazon.com' },
        { id: 'custom', label: 'Other Amazon region…', origin: '' }
    ];

    const GOG_API_URL =
        'https://embed.gog.com/account/getFilteredProducts';

    const EPIC_CARD_BADGE_CLASS = 'steam-epic-card-badge';
    const GOG_CARD_BADGE_CLASS = 'steam-gog-card-badge';
    const GG_DEALS_BADGES_CLASS = 'steam-gg-deals-ownership-badges';
    const GG_DEALS_OWNERSHIP_ROW_CLASS = 'steam-gg-deals-ownership-row';
    const AMAZON_CARD_BADGE_CLASS = 'steam-amazon-card-badge';
    const STEAM_CARD_BADGE_CLASS = 'steam-steam-card-badge';

    let originalSteamTitle = null;
    let activeCardBadgeTooltip = null;
    let lastSteamApiRequestAt = 0;

    function closeCardBadgeTooltip() {
        if (!activeCardBadgeTooltip) return;
        activeCardBadgeTooltip.element.remove();
        activeCardBadgeTooltip = null;
    }

    function toggleCardBadgeTooltip(badge, content) {
        if (activeCardBadgeTooltip && activeCardBadgeTooltip.badge === badge) {
            closeCardBadgeTooltip();
            return;
        }

        closeCardBadgeTooltip();
        const tooltip = document.createElement('div');
        tooltip.className = 'steam-card-version-tooltip';
        tooltip.setAttribute('role', 'tooltip');
        tooltip.textContent = content;
        tooltip.style.cssText = `
            position: fixed;
            z-index: 1000000;
            max-width: min(320px, calc(100vw - 24px));
            padding: 9px 11px;
            border: 1px solid #526274;
            border-radius: 5px;
            background: #111822;
            color: #e8edf2;
            box-shadow: 0 5px 18px rgba(0, 0, 0, .6);
            font: 12px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
            white-space: pre-line;
            pointer-events: auto;
        `;
        document.body.appendChild(tooltip);

        const rect = badge.getBoundingClientRect();
        const tooltipRect = tooltip.getBoundingClientRect();
        const left = Math.max(12, Math.min(rect.left, window.innerWidth - tooltipRect.width - 12));
        const belowTop = rect.bottom + 6;
        const top = belowTop + tooltipRect.height <= window.innerHeight - 8
            ? belowTop
            : Math.max(8, rect.top - tooltipRect.height - 6);
        tooltip.style.left = `${left}px`;
        tooltip.style.top = `${top}px`;
        activeCardBadgeTooltip = { badge, element: tooltip };
    }

    function isEpicPage() {
        return (
            location.hostname === 'accounts.epicgames.com' ||
            location.hostname === 'www.epicgames.com' ||
            location.hostname === 'store.epicgames.com'
        );
    }

    function isEpicAccountPage() {
        return location.hostname === 'accounts.epicgames.com' ||
            (location.hostname === 'www.epicgames.com' && location.pathname.startsWith('/account/'));
    }

    function isEpicProductPage() {
        return location.hostname === 'store.epicgames.com' && /\/p\/[^/]+/i.test(location.pathname);
    }

    function isGogPage() {
        return (
            location.hostname === 'www.gog.com' ||
            location.hostname === 'gog.com' ||
            location.hostname === 'embed.gog.com'
        );
    }

    function isGogProductPage() {
        return /\/game\/[^/]+\/?$/i.test(location.pathname);
    }

    function isSteamPage() {
        return location.hostname === 'store.steampowered.com';
    }

    function isSteamCommunityGamesPage() {
        return location.hostname === 'steamcommunity.com' &&
            /^\/(?:my|profiles\/\d+|id\/[^/]+)\/games\/?$/i.test(location.pathname);
    }

    function isGgDealsPage() {
        return location.hostname === 'gg.deals' || location.hostname === 'www.gg.deals';
    }

    function isAmazonGamesPage() {
        return (
            isAmazonCollectionHost(location.hostname) &&
            /^\/claims\/my-collection\/?$/.test(location.pathname)
        );
    }


    const PAGE_SETTINGS_GROUPS = [
        { title: 'Appearance', items: [['showOwnedLabel', 'Show “Owned:” text next to store badges']] },
        { title: 'Storefronts & giveaways', items: [
            ['steam', 'Steam Store'], ['steamGifts', 'SteamGifts giveaways'],
            ['epicStore', 'Epic Games Store'], ['gogStore', 'GOG store'], ['ggDeals', 'GG.deals']
        ]},
        { title: 'Library sync & accounts', items: [
            ['steamCommunity', 'Steam Community library / session sync'],
            ['epicAccount', 'Epic account / purchase sync'],
            ['gogAccount', 'GOG account / library sync'], ['amazon', 'Amazon Games collection']
        ]}
    ];
    const PAGE_SETTINGS = PAGE_SETTINGS_GROUPS.flatMap(group => group.items);

    function getPageSettings() {
        const saved = GM_getValue(PAGE_SETTINGS_KEY, {});
        return Object.fromEntries(PAGE_SETTINGS.map(([key]) => [key, saved?.[key] !== false]));
    }

    function isSteamGiftsPage() {
        return /^(www\.)?steamgifts\.com$/i.test(location.hostname);
    }

    function isGogAccountPage() {
        return isGogPage() && /^\/account(?:\/|$)/i.test(location.pathname);
    }

    function currentPageSetting() {
        if (isSteamGiftsPage()) return 'steamGifts';
        if (isSteamPage()) return 'steam';
        if (isSteamCommunityGamesPage()) return 'steamCommunity';
        if (isEpicPage()) return isEpicAccountPage() ? 'epicAccount' : 'epicStore';
        if (isGogPage()) return isGogAccountPage() ? 'gogAccount' : 'gogStore';
        if (isAmazonGamesPage()) return 'amazon';
        if (isGgDealsPage()) return 'ggDeals';
        return null;
    }

    function openPageSettings() {
        if (!document.body || document.getElementById('ownership-page-settings')) return;
        const overlay = document.createElement('div');
        overlay.id = 'ownership-page-settings';
        overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;background:#0009;font:14px Arial,sans-serif;color:#eee;';
        const panel = document.createElement('div');
        panel.setAttribute('role','dialog');
        panel.setAttribute('aria-label','Ownership checker page settings');
        panel.style.cssText = 'box-sizing:border-box;width:360px;max-width:94vw;max-height:90vh;overflow:auto;background:#20252c;border:1px solid #57616d;border-radius:10px;padding:18px;box-shadow:0 10px 40px #0009;';
        const heading = document.createElement('h2');
        heading.textContent = 'Game Ownership settings';
        heading.style.cssText = 'color:#fff;font-size:18px;margin:0 0 12px;';
        panel.appendChild(heading);
        const description = document.createElement('p');
        description.textContent = 'Customize the ownership indicator and choose where the checker is active. Changes apply after reload.';
        description.style.cssText = 'color:#ccc;margin:0 0 12px;line-height:1.4;';
        panel.appendChild(description);
        const current = getPageSettings(), inputs = {};
        for (const group of PAGE_SETTINGS_GROUPS) {
            const section = document.createElement('div');
            section.style.cssText = 'border-top:1px solid #48525d;margin:12px 0 0;padding-top:10px;';
            const category = document.createElement('div');
            category.textContent = group.title;
            category.style.cssText = 'all:initial;display:block !important;color:#9bd8ff !important;font:700 13px/1.4 Arial,sans-serif !important;margin:0 0 5px !important;text-align:left !important;';
            section.appendChild(category);
            for (const [key,label] of group.items) {
            const row = document.createElement('label');
            row.style.cssText = 'all:initial;display:grid !important;grid-template-columns:20px minmax(0,1fr) !important;gap:10px !important;align-items:center !important;padding:8px 0 !important;color:#eee !important;font:14px/1.4 Arial,sans-serif !important;text-align:left !important;cursor:pointer;';
            const input = document.createElement('input');
            input.type = 'checkbox';
            input.style.cssText = 'all:revert;appearance:auto !important;display:block !important;box-sizing:border-box !important;width:15px !important;height:15px !important;margin:0 !important;padding:0 !important;justify-self:start !important;accent-color:#2786d6;';
            input.checked = current[key];
            inputs[key] = input;
            const caption = document.createElement('span');
            caption.textContent = label;
            caption.style.cssText = 'all:initial;display:block !important;color:#eee !important;font:14px/1.4 Arial,sans-serif !important;text-align:left !important;white-space:normal !important;';
            row.append(input, caption);
                section.appendChild(row);
            }
            panel.appendChild(section);
        }
        const actions = document.createElement('div');
        actions.style.cssText = 'display:flex;gap:8px;justify-content:flex-end;margin-top:12px;';
        for (const [label,action] of [['Cancel',()=>overlay.remove()],['Save & reload',()=>{
            GM_setValue(PAGE_SETTINGS_KEY,Object.fromEntries(PAGE_SETTINGS.map(([key])=>[key,inputs[key].checked])));
            overlay.remove();
            location.reload();
        }]]) {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = label;
            button.style.cssText = 'padding:8px 12px;border:1px solid #57616d;border-radius:5px;background:#344a60;color:#fff;cursor:pointer;';
            button.addEventListener('click',action);
            actions.appendChild(button);
        }
        panel.appendChild(actions);
        overlay.appendChild(panel);
        overlay.addEventListener('click',event=>{if(event.target===overlay)overlay.remove();});
        document.body.appendChild(overlay);
    }

    function openDirectTab(url) {
        if (typeof GM_openInTab === 'function') {
            GM_openInTab(url, { active: true, insert: true, setParent: true });
        } else {
            window.open(url, '_blank', 'noopener,noreferrer');
        }
    }

    function normalizePurchaseTimestamp(value) {
        if (!value) return 0;
        const numeric = Number(value);
        if (Number.isFinite(numeric) && numeric > 0) return numeric < 1e11 ? numeric * 1000 : numeric;
        const parsed = Date.parse(value);
        return Number.isFinite(parsed) ? parsed : 0;
    }

    function getEpicLastPurchase() { return GM_getValue(EPIC_LAST_PURCHASE_KEY, null); }
    function getGogLastPurchase() { return GM_getValue(GOG_LAST_PURCHASE_KEY, null); }

    function formatPurchaseDisplay(info) {
        if (!info) return 'Not recorded — sync library to update';
        const date = normalizePurchaseTimestamp(info.date);
        const parts = [];
        if (info.title) parts.push(info.title);
        if (date) parts.push(new Date(date).toLocaleDateString());
        return parts.join(' · ') || 'Not recorded — sync library to update';
    }

    function getStoredPurchaseText(platform) {
        return platform === 'gog'
            ? 'Latest library title / order date: ' + formatPurchaseDisplay(getGogLastPurchase())
            : 'Last purchase: ' + formatPurchaseDisplay(getEpicLastPurchase());
    }

    function requestGogJson(url, timeout = 30000) {
        return new Promise((resolve,reject) => GM_xmlhttpRequest({
            method:'GET', url, anonymous:false, timeout,
            headers:{Accept:'application/json, text/plain, */*','X-Requested-With':'XMLHttpRequest'},
            onload(response) {
                if (response.status < 200 || response.status >= 300) return reject(new Error('GOG HTTP ' + response.status));
                try { resolve(JSON.parse(response.responseText)); } catch(error) { reject(error); }
            },
            onerror:()=>reject(new Error('GOG request failed')),
            ontimeout:()=>reject(new Error('GOG request timed out'))
        }));
    }

    async function fetchGogLatestOrderDate() {
        for (const origin of ['https://embed.gog.com', 'https://www.gog.com']) {
            try {
                const data = await requestGogJson(origin + '/account/settings/orders/data?page=1', 7000);
                const date = normalizePurchaseTimestamp(data?.orders?.[0]?.date);
                if (date) return date;
            } catch (_) { /* Optional metadata; never fail a library sync. */ }
        }
        return 0;
    }

    function getCurrentStorePlatform() {
        if (isSteamPage()) return 'steam';
        if (isEpicPage()) return 'epic';
        if (isGogPage()) return 'gog';
        if (isAmazonGamesPage()) return 'amazon';
        return null;
    }

    function isAmazonCollectionHost(hostname) {
        return /^(?:luna|gaming)\.amazon\.(?:com(?:\.[a-z]{2})?|co\.[a-z]{2}|[a-z]{2,3})$/i.test(hostname || '');
    }

    function getAmazonRegionOrigin() {
        const stored = GM_getValue(AMAZON_REGION_KEY, '');
        if (!stored) return '';
        try {
            const url = new URL(stored);
            if (url.protocol !== 'https:' || !isAmazonCollectionHost(url.hostname)) return '';
            return url.origin;
        } catch (_) {
            return '';
        }
    }

    function getAmazonGamesCollectionUrl() {
        const origin = getAmazonRegionOrigin();
        return origin ? `${origin}/claims/my-collection` : '';
    }

    function getAmazonRegionLabel(origin = getAmazonRegionOrigin()) {
        const region = AMAZON_REGIONS.find(option => option.origin === origin);
        if (region) return region.label;
        try {
            return origin ? new URL(origin).hostname : 'Not selected';
        } catch (_) {
            return 'Not selected';
        }
    }

    function normalizeTitle(title) {
        return String(title || '')
            .toLowerCase()
            .replace(/[™®©]/g, '')
            .replace(/&/g, ' and ')
            .replace(/[’']/g, '')
            .replace(/[:\-–—_/\\|]/g, ' ')
            .replace(/[^\p{L}\p{N}\s]/gu, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    function normalizeCollapsed(title) {
        return normalizeTitle(title).replace(/\s+/g, '');
    }

    function removePurchasePrefix(title) {
        return title
            .replace(/^purchased[:\-–—\s]+/i, '')
            .replace(/^purchase[:\-–—\s]+/i, '')
            .trim();
    }

    function removeEditionSuffix(title) {
        let result = title;

        const suffixes = [
            ' game of the year edition',
            ' game of the year',
            ' goty edition',
            ' goty',
            ' game of the yorha edition',
            ' complete edition',
            ' complete collection',
            ' complete',
            ' ultimate edition',
            ' ultimate',
            ' digital deluxe edition',
            ' digital deluxe',
            ' deluxe edition',
            ' deluxe',
            ' definitive edition',
            ' definitive experience',
            ' definitive',
            ' enhanced edition',
            ' enhanced',
            ' legendary edition',
            ' legendary',
            ' gold edition',
            ' gold',
            ' platinum edition',
            ' platinum',
            ' diamond edition',
            ' premium edition',
            ' premium',
            ' founders edition',
            ' founders',
            ' standard edition',
            ' standard',
            ' anniversary edition',
            ' anniversary',
            ' special edition',
            ' special',
            ' collectors edition',
            ' collector edition',
            ' collectors',
            ' directors cut',
            ' director cut',
            ' final cut',
            ' royal edition',
            ' imperial edition',
            ' legacy edition',
            ' master collection',
            ' remastered',
            ' remaster',
            ' year one edition',
            ' year 1 edition',
            ' day one edition',
            ' launch edition',
            ' vr edition',
            ' vr'
        ];

        let changed = true;

        while (changed) {
            changed = false;

            for (const suffix of suffixes) {
                if (result.endsWith(suffix)) {
                    result = result.slice(0, -suffix.length).trim();
                    changed = true;
                    break;
                }
            }
        }

        // Generic "<Word> edition" removal if title has at least one other word remaining
        const genericEditionMatch = result.match(/^(.*\b[a-z0-9]+)\s+([a-z0-9]+)\s+edition$/i);
        if (genericEditionMatch && genericEditionMatch[1].trim().length > 1) {
            result = genericEditionMatch[1].trim();
        }

        return result;
    }

    function getComparisonTitle(title) {
        let result = normalizeTitle(title);
        result = removePurchasePrefix(result);
        result = removeEditionSuffix(result);
        return result;
    }

    // Keep edition words in the storage key so different editions of one game
    // survive syncing, while comparisons still use getComparisonTitle().
    function getLibraryKey(title) {
        return removePurchasePrefix(normalizeTitle(title));
    }

    function getStoredLibraryKey(entry) {
        const title = typeof entry === 'string'
            ? entry
            : (entry && (entry.original || entry.normalized)) || '';
        return getLibraryKey(title);
    }

    function detectEditionName(originalTitle, baseComparisonTitle) {
        if (!originalTitle) return null;
        const norm = normalizeTitle(originalTitle);

        const editionPatterns = [
            { pattern: /\bgame\s+of\s+the\s+year(\s+edition)?\b|\bgoty(\s+edition)?\b/i, name: 'Game of the Year Edition' },
            { pattern: /\bgame\s+of\s+the\s+yorha(\s+edition)?\b/i, name: 'Game of the YoRHa Edition' },
            { pattern: /\bcomplete\s+edition\b|\bcomplete\s+collection\b/i, name: 'Complete Edition' },
            { pattern: /\bultimate\s+edition\b/i, name: 'Ultimate Edition' },
            { pattern: /\bdigital\s+deluxe(\s+edition)?\b/i, name: 'Digital Deluxe Edition' },
            { pattern: /\bdeluxe\s+edition\b/i, name: 'Deluxe Edition' },
            { pattern: /\bdefinitive\s+edition\b|\bdefinitive\s+experience\b/i, name: 'Definitive Edition' },
            { pattern: /\benhanced\s+edition\b/i, name: 'Enhanced Edition' },
            { pattern: /\bdirector['’]?s\s+cut\b/i, name: "Director's Cut" },
            { pattern: /\bfinal\s+cut\b/i, name: 'Final Cut' },
            { pattern: /\bcollector['’]?s\s+edition\b/i, name: "Collector's Edition" },
            { pattern: /\blegendary\s+edition\b/i, name: 'Legendary Edition' },
            { pattern: /\bgold\s+edition\b/i, name: 'Gold Edition' },
            { pattern: /\bplatinum\s+edition\b/i, name: 'Platinum Edition' },
            { pattern: /\bpremium\s+edition\b/i, name: 'Premium Edition' },
            { pattern: /\banniversary\s+edition\b/i, name: 'Anniversary Edition' },
            { pattern: /\bspecial\s+edition\b/i, name: 'Special Edition' },
            { pattern: /\broyal\s+edition\b/i, name: 'Royal Edition' },
            { pattern: /\bimperial\s+edition\b/i, name: 'Imperial Edition' },
            { pattern: /\bstandard\s+edition\b/i, name: 'Standard Edition' },
            { pattern: /\bfounders\s+edition\b/i, name: 'Founders Edition' },
            { pattern: /\bremastered\b|\bremaster\b/i, name: 'Remastered' },
            { pattern: /\bvr\s+edition\b|\b\(vr\)\b/i, name: 'VR Edition' }
        ];

        for (const ep of editionPatterns) {
            if (ep.pattern.test(originalTitle) || ep.pattern.test(norm)) {
                return ep.name;
            }
        }

        const genericMatch = originalTitle.match(/\b([A-Za-z0-9]+)\s+Edition\b/i);
        if (genericMatch) {
            const word = genericMatch[1];
            return `${word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()} Edition`;
        }

        if (baseComparisonTitle && getComparisonTitle(originalTitle) === baseComparisonTitle) {
            return null;
        }

        return null;
    }

    function findLibraryMatches(library, targetComparisonTitle) {
        if (!Array.isArray(library) || library.length === 0 || !targetComparisonTitle) {
            return [];
        }

        const targetNorm = targetComparisonTitle;
        const targetCollapsed = targetNorm.replace(/\s+/g, '');
        const matches = [];
        const seenOriginals = new Set();

        for (const entry of library) {
            const original =
                typeof entry === 'string'
                    ? entry
                    : (entry.original || entry.normalized || '');

            if (!original || seenOriginals.has(original)) continue;

            const entryNorm = getComparisonTitle(original);
            const entryCollapsed = entryNorm.replace(/\s+/g, '');

            let matchType = null;
            if (entryNorm === targetNorm) {
                matchType = 'exact';
            } else if (targetCollapsed && entryCollapsed === targetCollapsed) {
                matchType = 'collapsed';
            }

            if (matchType) {
                seenOriginals.add(original);
                const edition = detectEditionName(original, targetNorm);
                matches.push({
                    original: original,
                    edition: edition,
                    matchType: matchType
                });
            }
        }

        return matches;
    }

    function getEpicPurchaseLibrary() {
        const library = GM_getValue(EPIC_LIBRARY_KEY, []);
        return Array.isArray(library) ? library : [];
    }

    function getEpicSupplementalLibrary() {
        const library = GM_getValue(EPIC_SUPPLEMENTAL_KEY, []);
        return Array.isArray(library) ? library : [];
    }

    function mergeEpicTitles(...libraries) {
        const unique = new Map();
        for (const library of libraries) for (const entry of library) {
            const original = typeof entry === 'string' ? entry : entry?.original || entry?.normalized;
            const normalized = getLibraryKey(original);
            if (original && normalized && !unique.has(normalized)) unique.set(normalized, { original, normalized });
        }
        return [...unique.values()];
    }

    function saveEpicSupplementalTitles(titles) {
        const previous = getEpicSupplementalLibrary();
        const merged = mergeEpicTitles(previous, titles);
        if (merged.length !== previous.length) GM_setValue(EPIC_SUPPLEMENTAL_KEY, merged);
    }

    function getEpicLibrary() {
        return mergeEpicTitles(getEpicPurchaseLibrary(), getEpicSupplementalLibrary());
    }

    function getEpicSyncTime() {
        return GM_getValue(EPIC_SYNC_TIME_KEY, 0);
    }

    function isEpicCacheValid() {
        const library = getEpicPurchaseLibrary();
        const syncTime = getEpicSyncTime();

        return (
            library.length > 0 &&
            syncTime > 0 &&
            Date.now() - syncTime <= CACHE_DURATION
        );
    }

    function findEpicOwnedMatches(comparisonTitle) {
        return findLibraryMatches(isEpicCacheValid() ? getEpicLibrary() : getEpicSupplementalLibrary(), comparisonTitle);
    }

    function findEpicOwnedTitle(normalizedTitle) {
        const matches = findEpicOwnedMatches(normalizedTitle);
        return matches.length > 0 ? matches[0].original : null;
    }

    function getGogLibrary() {
        const library = GM_getValue(GOG_LIBRARY_KEY, []);
        return Array.isArray(library) ? library : [];
    }

    function getGogSyncTime() {
        return GM_getValue(GOG_SYNC_TIME_KEY, 0);
    }

    function isGogCacheValid() {
        const library = getGogLibrary();
        const syncTime = getGogSyncTime();

        return (
            library.length > 0 &&
            syncTime > 0 &&
            Date.now() - syncTime <= CACHE_DURATION
        );
    }

    function findGogOwnedMatches(comparisonTitle) {
        if (!isGogCacheValid()) return [];
        return findLibraryMatches(getGogLibrary(), comparisonTitle);
    }

    function findGogOwnedTitle(normalizedTitle) {
        const matches = findGogOwnedMatches(normalizedTitle);
        return matches.length > 0 ? matches[0].original : null;
    }

    function getAmazonLibrary() {
        const library = GM_getValue(AMAZON_LIBRARY_KEY, []);
        return Array.isArray(library) ? library : [];
    }

    function getAmazonSyncTime() {
        return GM_getValue(AMAZON_SYNC_TIME_KEY, 0);
    }

    function isAmazonCacheValid() {
        const library = getAmazonLibrary();
        const syncTime = getAmazonSyncTime();
        return library.length > 0 && syncTime > 0 && Date.now() - syncTime <= CACHE_DURATION;
    }

    function findAmazonOwnedMatches(comparisonTitle) {
        if (!isAmazonCacheValid()) return [];
        return findLibraryMatches(getAmazonLibrary(), comparisonTitle);
    }

    function getSteamLibrary() {
        const library = GM_getValue(STEAM_LIBRARY_KEY, []);
        return Array.isArray(library) ? library : [];
    }

    function getSteamSyncTime() {
        return GM_getValue(STEAM_SYNC_TIME_KEY, 0);
    }

    function isSteamCacheValid() {
        const library = getSteamLibrary();
        const syncTime = getSteamSyncTime();
        return library.length > 0 && syncTime > 0 && Date.now() - syncTime <= CACHE_DURATION;
    }

    function findSteamOwnedMatches(comparisonTitle) {
        if (!isSteamCacheValid()) return [];
        return findLibraryMatches(getSteamLibrary(), comparisonTitle);
    }

    function getSteamSyncMode() {
        return GM_getValue(STEAM_SYNC_MODE_KEY, '');
    }

    function openSteamSyncSettingsDialog(onSave) {
        if (document.getElementById('steam-library-settings-dialog')) return;
        const overlay = document.createElement('div');
        overlay.id = 'steam-library-settings-dialog';
        overlay.style.cssText = 'position:fixed;inset:0;z-index:1000002;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.65);font:14px/1.45 Arial,sans-serif;';
        const panel = document.createElement('div');
        panel.style.cssText = 'width:min(460px,100%);padding:20px;border:1px solid #48647a;border-radius:8px;background:#171d25;color:#e1e8ee;box-shadow:0 12px 40px rgba(0,0,0,.6);';

        const heading = document.createElement('div');
        heading.textContent = 'Steam ownership sync';
        heading.style.cssText = 'font-size:18px;font-weight:700;margin-bottom:8px;';
        const description = document.createElement('div');
        description.textContent = 'Choose how to read your Steam games library. Your synced game names are stored in Tampermonkey storage.';
        description.style.cssText = 'color:#b8c4d0;margin-bottom:14px;';

        const mode = document.createElement('select');
        mode.style.cssText = 'width:100%;padding:9px;border:1px solid #52687b;border-radius:4px;background:#202a35;color:#fff;';
        mode.innerHTML = '<option value="">Select a sync method</option><option value="session">Signed-in Steam session (no API key)</option><option value="api">Steam Web API key</option>';
        mode.value = getSteamSyncMode();

        const apiFields = document.createElement('div');
        apiFields.style.cssText = 'display:none;margin-top:10px;';
        const keyInput = document.createElement('input');
        keyInput.type = 'password';
        keyInput.autocomplete = 'off';
        keyInput.placeholder = 'Steam Web API key';
        keyInput.value = GM_getValue(STEAM_API_KEY_KEY, '');
        keyInput.style.cssText = 'width:100%;box-sizing:border-box;margin-bottom:8px;padding:9px;border:1px solid #52687b;border-radius:4px;background:#202a35;color:#fff;';
        const steamIdInput = document.createElement('input');
        steamIdInput.type = 'text';
        steamIdInput.autocomplete = 'off';
        steamIdInput.placeholder = 'SteamID64 or Steam profile URL';
        steamIdInput.value = GM_getValue(STEAM_ID_KEY, '');
        steamIdInput.style.cssText = 'width:100%;box-sizing:border-box;padding:9px;border:1px solid #52687b;border-radius:4px;background:#202a35;color:#fff;';
        const apiNote = document.createElement('div');
        apiNote.textContent = 'The key is kept locally and sent only to api.steampowered.com. API sync waits at least 1 second between requests.';
        apiNote.style.cssText = 'color:#9eacba;font-size:12px;margin-top:7px;';
        const keyHelp = document.createElement('a');
        keyHelp.href = 'https://steamcommunity.com/dev/apikey';
        keyHelp.target = '_blank';
        keyHelp.rel = 'noopener noreferrer';
        keyHelp.textContent = 'Get a Steam Web API key';
        keyHelp.style.cssText = 'display:inline-block;margin-top:7px;color:#66c0f4;';
        apiFields.append(keyInput, steamIdInput, apiNote, keyHelp);

        const sessionNote = document.createElement('div');
        sessionNote.textContent = 'After saving, open your Steam profile’s Games page and use the Sync Steam library button there.';
        sessionNote.style.cssText = 'color:#9eacba;font-size:12px;margin-top:9px;';
        const error = document.createElement('div');
        error.style.cssText = 'min-height:18px;margin-top:8px;color:#ff8c8c;font-size:12px;';
        const actions = document.createElement('div');
        actions.style.cssText = 'display:flex;justify-content:flex-end;gap:8px;margin-top:12px;';
        const cancel = document.createElement('button');
        cancel.type = 'button';
        cancel.textContent = 'Cancel';
        const save = document.createElement('button');
        save.type = 'button';
        save.textContent = 'Save';
        [cancel, save].forEach(button => {
            button.style.cssText = 'padding:8px 12px;border:1px solid #52687b;border-radius:4px;background:#273441;color:#eee;cursor:pointer;';
        });
        save.style.cssText += 'border-color:#66c0f4;background:#66c0f4;color:#10202c;font-weight:700;';

        function updateMode() {
            apiFields.style.display = mode.value === 'api' ? 'block' : 'none';
            sessionNote.style.display = mode.value === 'session' ? 'block' : 'none';
            error.textContent = '';
        }
        mode.addEventListener('change', updateMode);
        updateMode();
        cancel.addEventListener('click', () => overlay.remove());
        save.addEventListener('click', function () {
            const selectedMode = mode.value;
            if (!selectedMode) {
                error.textContent = 'Choose one of the two Steam library sync methods.';
                return;
            }
            if (selectedMode === 'api' && (!keyInput.value.trim() || !steamIdInput.value.trim())) {
                error.textContent = 'Enter both your Steam Web API key and SteamID64 or profile URL.';
                return;
            }
            GM_setValue(STEAM_SYNC_MODE_KEY, selectedMode);
            if (selectedMode === 'api') {
                GM_setValue(STEAM_API_KEY_KEY, keyInput.value.trim());
                GM_setValue(STEAM_ID_KEY, steamIdInput.value.trim());
            } else {
                GM_setValue(STEAM_API_KEY_KEY, '');
                GM_setValue(STEAM_ID_KEY, '');
            }
            overlay.remove();
            if (typeof onSave === 'function') onSave(selectedMode);
        });

        actions.append(cancel, save);
        panel.append(heading, description, mode, apiFields, sessionNote, error, actions);
        overlay.appendChild(panel);
        overlay.addEventListener('click', event => {
            if (event.target === overlay) overlay.remove();
        });
        document.body.appendChild(overlay);
    }

    function waitForSteamApiSlot() {
        const lastRequest = Math.max(lastSteamApiRequestAt, GM_getValue(STEAM_API_LAST_REQUEST_KEY, 0));
        const delay = Math.max(0, 1000 - (Date.now() - lastRequest));
        return new Promise(resolve => setTimeout(function () {
            lastSteamApiRequestAt = Date.now();
            GM_setValue(STEAM_API_LAST_REQUEST_KEY, lastSteamApiRequestAt);
            resolve();
        }, delay));
    }

    async function requestSteamApi(url) {
        await waitForSteamApiSlot();
        return new Promise((resolve, reject) => {
            GM_xmlhttpRequest({
                method: 'GET',
                url,
                timeout: 30000,
                onload: response => {
                    if (response.status < 200 || response.status >= 300) {
                        reject(new Error(`Steam Web API returned HTTP ${response.status}.`));
                        return;
                    }
                    try {
                        resolve(JSON.parse(response.responseText));
                    } catch (_) {
                        reject(new Error('Steam returned an unreadable Web API response.'));
                    }
                },
                onerror: () => reject(new Error('Could not reach api.steampowered.com.')),
                ontimeout: () => reject(new Error('Steam Web API request timed out.'))
            });
        });
    }

    function parseSteamId(value) {
        const directId = String(value || '').match(/\b\d{17}\b/);
        if (directId) return { steamId: directId[0] };
        try {
            const url = new URL(value);
            const vanity = url.pathname.match(/^\/id\/([^/]+)/i);
            if (vanity) return { vanity: vanity[1] };
        } catch (_) { }
        const vanityText = String(value || '').trim().match(/^[A-Za-z0-9_-]+$/);
        return vanityText ? { vanity: vanityText[0] } : null;
    }

    async function syncSteamLibraryFromApi() {
        const apiKey = GM_getValue(STEAM_API_KEY_KEY, '');
        const idInput = GM_getValue(STEAM_ID_KEY, '');
        if (!apiKey || !idInput) throw new Error('Configure your Steam Web API key and Steam profile first.');
        const parsedId = parseSteamId(idInput);
        if (!parsedId) throw new Error('Use a SteamID64 or a Steam profile URL.');
        let steamId = parsedId.steamId;
        if (!steamId) {
            const vanityUrl = new URL('https://api.steampowered.com/ISteamUser/ResolveVanityURL/v1/');
            vanityUrl.searchParams.set('key', apiKey);
            vanityUrl.searchParams.set('vanityurl', parsedId.vanity);
            const vanityResult = await requestSteamApi(vanityUrl.href);
            steamId = vanityResult.response && vanityResult.response.success === 1
                ? vanityResult.response.steamid
                : '';
            if (!steamId) throw new Error('Steam could not resolve that custom profile URL.');
        }

        const gamesUrl = new URL('https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/');
        gamesUrl.searchParams.set('key', apiKey);
        gamesUrl.searchParams.set('steamid', steamId);
        gamesUrl.searchParams.set('include_appinfo', 'true');
        gamesUrl.searchParams.set('include_played_free_games', 'true');
        const result = await requestSteamApi(gamesUrl.href);
        const games = result.response && Array.isArray(result.response.games) ? result.response.games : null;
        if (!games) throw new Error('Steam returned no visible game list. Check the profile’s game-details privacy setting and SteamID.');
        const library = games.filter(game => game && game.name).map(game => ({
            original: game.name,
            normalized: normalizeTitle(game.name),
            edition: detectEditionName(game.name, getComparisonTitle(game.name))
        }));
        if (library.length === 0) throw new Error('Steam returned an empty library. Check the profile’s game-details privacy setting.');
        GM_setValue(STEAM_LIBRARY_KEY, library);
        GM_setValue(STEAM_SYNC_TIME_KEY, Date.now());
        return library;
    }

    function getSteamSessionLibraryRows() {
        const rows = document.querySelectorAll('#games_list_rows .gameListRow, .gameListRow, [data-appid], #games_list_rows a[href*="/app/"]');
        const games = new Map();
        rows.forEach(row => {
            const titleSelector = '.gameListRowItemName, .game_name, [class*="gameListRowItemName"], [data-app-name]';
            const titleElement = row.matches(titleSelector) ? row : row.querySelector(titleSelector);
            const title = cleanCardText((titleElement && (titleElement.getAttribute('data-app-name') || titleElement.textContent)) ||
                row.getAttribute('data-app-name') || row.getAttribute('aria-label') || row.getAttribute('title') ||
                getTitleFromSlug(row.getAttribute('href')));
            if (title) games.set(getLibraryKey(title), {
                original: title,
                normalized: normalizeTitle(title),
                edition: detectEditionName(title, getComparisonTitle(title))
            });
        });
        return [...games.values()];
    }

    function getSteamLoadMoreControl() {
        const candidates = document.querySelectorAll('button, a, [role="button"], [class*="loadMore"], [class*="load_more"]');
        return [...candidates].find(element => {
            const text = cleanCardText(element.textContent || element.getAttribute('aria-label') || element.getAttribute('title'));
            const style = window.getComputedStyle(element);
            return text && /^(?:load|show|see)\s+(?:\d+\s+)?more(?:\s+games)?$/i.test(text) &&
                style.display !== 'none' && style.visibility !== 'hidden' && !element.disabled;
        }) || null;
    }

    async function syncSteamLibraryFromSessionPage(onProgress) {
        if (!isSteamCommunityGamesPage()) throw new Error('Open your signed-in Steam profile’s Games page first.');
        const originalScrollY = window.scrollY;
        let previousCount = -1;
        let stablePasses = 0;
        for (let pass = 0; pass < 100 && stablePasses < 3; pass++) {
            const count = getSteamSessionLibraryRows().length;
            if (onProgress) onProgress(count);
            stablePasses = count === previousCount ? stablePasses + 1 : 0;
            previousCount = count;
            if (stablePasses >= 3) break;
            const loadMore = getSteamLoadMoreControl();
            if (loadMore) loadMore.click();
            else window.scrollTo(0, document.body.scrollHeight);
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
        window.scrollTo(0, originalScrollY);
        const library = getSteamSessionLibraryRows();
        if (library.length === 0) throw new Error('No Steam game rows were found. Open the All Games list while signed in and retry.');
        GM_setValue(STEAM_LIBRARY_KEY, library);
        GM_setValue(STEAM_SYNC_TIME_KEY, Date.now());
        return library;
    }

    function startSteamLibrarySync(onStatus) {
        const mode = getSteamSyncMode();
        if (!mode) {
            openSteamSyncSettingsDialog(() => startSteamLibrarySync(onStatus));
            return;
        }
        if (mode === 'api') {
            syncSteamLibraryFromApi().then(library => {
                if (onStatus) onStatus(`Saved ${library.length} Steam games.`);
            }).catch(error => {
                if (onStatus) onStatus(error.message || 'Steam sync failed.');
            });
            return;
        }
        if (isSteamCommunityGamesPage()) {
            syncSteamLibraryFromSessionPage(count => {
                if (onStatus) onStatus(`Loaded ${count} Steam games…`);
            }).then(library => {
                if (onStatus) onStatus(`Saved ${library.length} Steam games.`);
            }).catch(error => {
                if (onStatus) onStatus(error.message || 'Steam sync failed.');
            });
            return;
        }
        window.open('https://steamcommunity.com/my/games/?tab=all', '_blank', 'noopener,noreferrer');
        if (onStatus) onStatus('Opened your Steam Games page. Use Sync Steam library there.');
    }

    function registerSteamSyncMenuCommands() {
        if (typeof GM_registerMenuCommand !== 'function') return;
        GM_registerMenuCommand('Configure Steam ownership sync', () => openSteamSyncSettingsDialog());
        GM_registerMenuCommand('Sync Steam library', () => startSteamLibrarySync(message => window.alert(message)));
    }

    function createSteamSessionSyncUI() {
        if (document.getElementById('steam-session-library-sync') || !document.body) return;
        const panel = document.createElement('div');
        panel.id = 'steam-session-library-sync';
        panel.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:999999;width:min(300px,calc(100vw - 40px));padding:12px;border:1px solid #45657d;border-radius:6px;background:#171d25;color:#e1e8ee;box-shadow:0 8px 24px rgba(0,0,0,.55);font:12px/1.45 Arial,sans-serif;';
        const title = document.createElement('div');
        title.textContent = 'Steam Ownership';
        title.style.cssText = 'font-size:14px;font-weight:700;margin-bottom:5px;';
        const status = document.createElement('div');
        status.textContent = `Saved games: ${getSteamLibrary().length} · Last sync: ${formatSyncDate(getSteamSyncTime())}`;
        status.style.cssText = 'color:#b8c4d0;margin-bottom:9px;';
        const sync = document.createElement('button');
        sync.type = 'button';
        sync.textContent = 'Sync Steam library';
        sync.style.cssText = 'padding:7px 10px;border:0;border-radius:4px;background:#66c0f4;color:#10202c;font-weight:700;cursor:pointer;';
        sync.addEventListener('click', function () {
            sync.disabled = true;
            sync.textContent = 'Loading library…';
            const finished = message => {
                status.textContent = message;
                sync.disabled = false;
                sync.textContent = 'Sync Steam library';
            };
            if (!getSteamSyncMode()) {
                openSteamSyncSettingsDialog(() => {
                    sync.disabled = false;
                    sync.textContent = 'Sync Steam library';
                    sync.click();
                });
                sync.disabled = false;
                sync.textContent = 'Sync Steam library';
            } else if (getSteamSyncMode() === 'api') {
                syncSteamLibraryFromApi().then(library => finished(`Saved ${library.length} Steam games.`))
                    .catch(error => finished(error.message || 'Steam sync failed.'));
            } else {
                syncSteamLibraryFromSessionPage(count => { status.textContent = `Loading Steam games… ${count} found`; })
                    .then(library => finished(`Saved ${library.length} Steam games.`))
                    .catch(error => finished(error.message || 'Steam sync failed.'));
            }
        });
        const pages = document.createElement('button');
        pages.type = 'button';
        pages.textContent = 'Ownership checker page settings';
        pages.style.cssText = 'display:block;margin:0 0 6px;padding:2px 0;border:0;background:none;color:#9bd8ff;font:11px Arial,sans-serif;text-decoration:underline;cursor:pointer;';
        pages.addEventListener('click', event => { event.stopPropagation(); openPageSettings(); });
        menu.appendChild(pages);
        const configure = document.createElement('button');
        configure.type = 'button';
        configure.textContent = 'Change sync method';
        configure.style.cssText = 'margin-left:8px;padding:7px 10px;border:1px solid #52687b;border-radius:4px;background:#273441;color:#e1e8ee;cursor:pointer;';
        configure.addEventListener('click', () => openSteamSyncSettingsDialog());
        panel.append(title, status, sync, configure);
        document.body.appendChild(panel);
    }

    function collectAmazonGamesFromPage(existingKeys = null) {
        const entries = document.querySelectorAll('[data-a-target="accordion_entry"]');
        const found = [];
        const seen = new Set();
        let hitExisting = false;

        for (const entry of entries) {
            const titleElement = entry.querySelector('h3[title], h3');
            const title = (titleElement && (titleElement.getAttribute('title') || titleElement.textContent))
                ?.trim();
            if (!title) continue;

            const deliveryMessage = entry.querySelector('[data-a-target="claim-entry-delivery-message-text"]');
            const deliveryText = deliveryMessage ? deliveryMessage.textContent.trim() : '';
            const hasCrownMarker = !!entry.querySelector(
                '[aria-label*="crown" i], [title*="crown" i], [data-a-target*="crown" i], [class*="crown" i], [data-testid*="crown" i]'
            );

            if (!/delivered to your amazon games library/i.test(deliveryText) && !hasCrownMarker) {
                continue;
            }

            const key = getLibraryKey(title);
            if (!key || seen.has(key)) continue;
            if (existingKeys && existingKeys.has(key)) {
                hitExisting = true;
                break;
            }
            seen.add(key);
            found.push({ normalized: key, original: title });
        }

        return { found, hitExisting };
    }

    function saveAmazonGames(found) {
        const existingLibrary = getAmazonLibrary();
        const existingKeys = new Set(existingLibrary.map(getStoredLibraryKey));
        const addedCount = found.filter(game => !existingKeys.has(getStoredLibraryKey(game))).length;
        const combined = [...found, ...existingLibrary];
        const unique = new Map();
        for (const game of combined) {
            const key = getStoredLibraryKey(game);
            if (key && !unique.has(key)) {
                unique.set(key, game.original || game.normalized);
            }
        }

        const library = Array.from(unique.entries()).map(([normalized, original]) => ({ normalized, original }));
        GM_setValue(AMAZON_LIBRARY_KEY, library);
        GM_setValue(AMAZON_SYNC_TIME_KEY, Date.now());
        return { library, addedCount };
    }

    function delay(milliseconds) {
        return new Promise(resolve => setTimeout(resolve, milliseconds));
    }

    function getAmazonSelectedPeriod() {
        const selectedButton = document.querySelector(
            '[data-a-target="time-window-filter-flyout"] button[data-type][data-a-target^="filter-button-selected"]'
        );
        if (selectedButton) return selectedButton.dataset.type;

        const filterDropdown = document.querySelector('[data-a-target="time-window-filter-dropdown"]');
        const dropdown = filterDropdown?.closest('button') ||
            document.querySelector('button[data-a-target="amazon-dropdown-header-interactable"][aria-label^="Filter by collected in"]');
        const headerText = (dropdown?.getAttribute('aria-label') ||
            filterDropdown?.textContent || '')
            .replace(/^filter by collected in\s*/i, '')
            .trim();
        if (!headerText) return null;

        const options = document.querySelectorAll('[data-a-target="time-window-filter-flyout"] button[data-type]');
        const matchingOption = Array.from(options).find(button =>
            button.dataset.type.toLowerCase() === headerText.toLowerCase() ||
            button.textContent.trim().toLowerCase() === headerText.toLowerCase()
        );
        if (matchingOption) return matchingOption.dataset.type;
        if (headerText.toLowerCase() === 'past 3 months') return 'past-3-months';
        return /^\d{4}$/.test(headerText) ? headerText : null;
    }

    async function openAmazonPeriodMenu() {
        let flyout = document.querySelector('[data-a-target="time-window-filter-flyout"]');
        const isHidden = element => !element || element.classList.contains('tw-hide') || element.getClientRects().length === 0;
        if (isHidden(flyout)) {
            const filterDropdown = document.querySelector('[data-a-target="time-window-filter-dropdown"]');
            const dropdown = filterDropdown?.closest('button') ||
                document.querySelector('button[data-a-target="amazon-dropdown-header-interactable"][aria-label^="Filter by collected in"]');
            if (!dropdown) throw new Error('Could not open Amazon’s collection period menu.');
            dropdown.click();
            await delay(1000);
        }

        const deadline = Date.now() + 10000;
        while (Date.now() < deadline) {
            flyout = document.querySelector('[data-a-target="time-window-filter-flyout"]');
            if (!isHidden(flyout) && flyout.querySelectorAll('button[data-type]').length > 0) {
                return flyout;
            }
            await delay(150);
        }
        throw new Error('Could not load Amazon’s collection periods. Open the collection filter and try again.');
    }

    async function selectAmazonPeriod(periodType) {
        if (getAmazonSelectedPeriod() === periodType) return;

        const flyout = await openAmazonPeriodMenu();
        const option = Array.from(flyout.querySelectorAll('button[data-type]'))
            .find(button => button.dataset.type === periodType);
        if (!option) throw new Error(`Amazon collection period “${periodType}” is unavailable.`);
        option.click();

        const selectionDeadline = Date.now() + 15000;
        while (getAmazonSelectedPeriod() !== periodType) {
            if (Date.now() >= selectionDeadline) {
                throw new Error(`Amazon did not switch to collection period “${periodType}”.`);
            }
            await delay(150);
        }

        // Let the selected period's entries finish rendering before scanning them.
        let previousSignature = null;
        let stableSince = Date.now();
        const renderDeadline = Date.now() + 20000;
        while (Date.now() < renderDeadline) {
            const signature = Array.from(document.querySelectorAll('[data-a-target="accordion_entry"]'))
                .map(entry => `${entry.querySelector('h3[title], h3')?.textContent || ''}|${entry.querySelector('[data-a-target="claim-entry-delivery-message-text"]')?.textContent || ''}`)
                .join('\n');
            if (signature !== previousSignature) {
                previousSignature = signature;
                stableSince = Date.now();
            } else if (Date.now() - stableSince >= 2800) {
                return;
            }
            await delay(250);
        }
        throw new Error(`Amazon’s “${periodType}” collection did not finish loading in time.`);
    }

    async function loadNextAmazonBatch(onProgress) {
        const moreLabel = document.querySelector('[data-a-target="see-more-button"]');
        const moreButton = moreLabel && moreLabel.closest('button');
        if (!moreButton) return false;

        const previousCount = document.querySelectorAll('[data-a-target="accordion_entry"]').length;
        onProgress?.(`Loading more titles (${previousCount} shown)…`);
        moreButton.click();

        const deadline = Date.now() + 30000;
        let lastCount = previousCount;
        let lastMoreLabel = moreLabel.textContent.trim();
        let lastEntriesSignature = null;
        let stableSince = null;
        let noMoreSince = null;
        while (Date.now() < deadline) {
            const entries = Array.from(document.querySelectorAll('[data-a-target="accordion_entry"]'));
            const currentCount = entries.length;
            const currentEntriesSignature = entries.map(entry =>
                `${entry.querySelector('h3[title], h3')?.textContent || ''}|${entry.querySelector('[data-a-target="claim-entry-delivery-message-text"]')?.textContent || ''}`
            ).join('\n');
            const currentMoreLabel = document.querySelector('[data-a-target="see-more-button"]')?.textContent.trim() || '';
            if (currentMoreLabel) {
                noMoreSince = null;
            } else if (noMoreSince === null) {
                noMoreSince = Date.now();
            }
            if (currentCount > previousCount) {
                if (currentCount !== lastCount || currentMoreLabel !== lastMoreLabel || currentEntriesSignature !== lastEntriesSignature) {
                    lastCount = currentCount;
                    lastMoreLabel = currentMoreLabel;
                    lastEntriesSignature = currentEntriesSignature;
                    stableSince = Date.now();
                } else if (
                    stableSince !== null &&
                    Date.now() - stableSince >= 5000 &&
                    (currentMoreLabel || (noMoreSince !== null && Date.now() - noMoreSince >= 5000))
                ) {
                    return true;
                }
            }
            await delay(250);
        }

        throw new Error('Amazon’s “See more” control did not load additional titles.');
    }

    async function loadAllAmazonTitles(onProgress) {
        let batchesLoaded = 0;
        while (await loadNextAmazonBatch(onProgress)) batchesLoaded += 1;
        return batchesLoaded;
    }

    async function collectAmazonPeriodQuickly(existingKeys, collected, onProgress) {
        while (true) {
            const result = collectAmazonGamesFromPage(existingKeys);
            result.found.forEach(game => collected.set(getStoredLibraryKey(game), game));
            if (result.hitExisting) return true;
            if (!(await loadNextAmazonBatch(onProgress))) return false;
        }
    }

    async function syncAmazonLibraryFromAllPeriods(options = {}) {
        const isFullSync = !!options.isFullSync;
        const onProgress = options.onProgress;
        const flyout = await openAmazonPeriodMenu();
        const filterButtons = Array.from(flyout.querySelectorAll('button[data-type]'));

        const periods = filterButtons.map(button => ({
            type: button.dataset.type,
            label: button.textContent.trim()
        }));
        const originalPeriod = getAmazonSelectedPeriod();
        if (!originalPeriod) throw new Error('Could not determine the selected Amazon collection period.');

        const existingLibrary = getAmazonLibrary();
        const existingKeys = new Set(existingLibrary.map(getStoredLibraryKey));
        const isSmart = !isFullSync && existingKeys.size > 0;
        const collected = new Map();
        let periodsScanned = 0;
        let stoppedAtExisting = false;
        try {
            for (let index = 0; index < periods.length; index += 1) {
                const period = periods[index];
                onProgress?.(`Scanning ${period.label || period.type} (${index + 1}/${periods.length})…`);
                if (getAmazonSelectedPeriod() !== period.type) {
                    await selectAmazonPeriod(period.type);
                } else {
                    // Allow the currently open page to settle before its first scan as well.
                    await delay(300);
                }

                periodsScanned += 1;
                if (isSmart) {
                    stoppedAtExisting = await collectAmazonPeriodQuickly(existingKeys, collected, onProgress);
                    if (stoppedAtExisting) break;
                } else {
                    await loadAllAmazonTitles(onProgress);
                    const result = collectAmazonGamesFromPage();
                    result.found.forEach(game => collected.set(getStoredLibraryKey(game), game));
                }
            }
        } finally {
            if (getAmazonSelectedPeriod() !== originalPeriod) {
                onProgress?.('Restoring your original collection period…');
                await selectAmazonPeriod(originalPeriod);
            }
        }

        if (collected.size === 0 && !isSmart) {
            throw new Error('No delivered Amazon Games titles were found in any available collection period.');
        }

        const result = saveAmazonGames(Array.from(collected.values()));
        return { ...result, periodCount: periodsScanned, scannedCount: collected.size, isSmart, stoppedAtExisting };
    }

    function formatSyncDate(timestamp) {
        if (!timestamp || timestamp <= 0) return 'Never';
        try {
            const date = new Date(timestamp);
            const now = new Date();
            const isToday = date.toDateString() === now.toDateString();
            const timeStr = date.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit'
            });
            if (isToday) {
                return `Today at ${timeStr}`;
            }
            const dateStr = date.toLocaleDateString([], {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            });
            return `${dateStr} ${timeStr}`;
        } catch (_) {
            return new Date(timestamp).toLocaleDateString();
        }
    }

    function amazonRegionIdForOrigin(origin) {
        const region = AMAZON_REGIONS.find(option => option.origin === origin);
        return region ? region.id : (origin ? 'custom' : '');
    }

    function openAmazonRegionDialog(onSave) {
        const existing = document.getElementById('steam-amazon-region-dialog');
        if (existing) return;

        const overlay = document.createElement('div');
        overlay.id = 'steam-amazon-region-dialog';
        overlay.style.cssText = 'position:fixed;inset:0;z-index:1000001;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.65);font:14px/1.45 Arial,sans-serif;';

        const panel = document.createElement('div');
        panel.style.cssText = 'width:min(420px,100%);padding:20px;border:1px solid #66527a;border-radius:8px;background:#17121f;color:#fff;box-shadow:0 12px 40px rgba(0,0,0,.6);';

        const title = document.createElement('div');
        title.textContent = 'Choose your Amazon Games region';
        title.style.cssText = 'font-size:18px;font-weight:700;margin-bottom:8px;';

        const description = document.createElement('div');
        description.textContent = 'This selects the Amazon store used by the sync link. You can change it later from the userscript menu.';
        description.style.cssText = 'color:#c6bdce;margin-bottom:14px;';

        const select = document.createElement('select');
        select.style.cssText = 'width:100%;padding:9px;border:1px solid #66527a;border-radius:4px;background:#241d2d;color:#fff;';
        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.textContent = 'Select a region';
        select.appendChild(placeholder);
        AMAZON_REGIONS.forEach(region => {
            const option = document.createElement('option');
            option.value = region.id;
            option.textContent = region.label;
            select.appendChild(option);
        });

        const customUrl = document.createElement('input');
        customUrl.type = 'url';
        customUrl.placeholder = 'https://luna.amazon.example';
        customUrl.autocomplete = 'url';
        customUrl.style.cssText = 'display:none;width:100%;box-sizing:border-box;margin-top:9px;padding:9px;border:1px solid #66527a;border-radius:4px;background:#241d2d;color:#fff;';

        const error = document.createElement('div');
        error.style.cssText = 'min-height:18px;margin-top:7px;color:#ff8c8c;font-size:12px;';

        const actions = document.createElement('div');
        actions.style.cssText = 'display:flex;justify-content:flex-end;gap:8px;margin-top:12px;';
        const cancel = document.createElement('button');
        cancel.type = 'button';
        cancel.textContent = 'Cancel';
        cancel.style.cssText = 'padding:8px 12px;border:1px solid #62566b;border-radius:4px;background:#2b2432;color:#eee;cursor:pointer;';
        const save = document.createElement('button');
        save.type = 'button';
        save.textContent = 'Save region';
        save.style.cssText = 'padding:8px 12px;border:1px solid #f0a42b;border-radius:4px;background:#f0a42b;color:#201407;font-weight:700;cursor:pointer;';

        const savedOrigin = getAmazonRegionOrigin();
        const currentOrigin = isAmazonCollectionHost(location.hostname)
            ? location.origin
            : '';
        const initialOrigin = savedOrigin || currentOrigin;
        select.value = amazonRegionIdForOrigin(initialOrigin);
        if (select.value === 'custom') customUrl.value = initialOrigin;
        customUrl.style.display = select.value === 'custom' ? 'block' : 'none';

        select.addEventListener('change', function () {
            customUrl.style.display = select.value === 'custom' ? 'block' : 'none';
            error.textContent = '';
        });
        cancel.addEventListener('click', () => overlay.remove());
        overlay.addEventListener('click', event => {
            if (event.target === overlay) overlay.remove();
        });
        save.addEventListener('click', function () {
            let origin = '';
            if (select.value === 'custom') {
                try {
                    let value = customUrl.value.trim();
                    if (value && !/^https?:\/\//i.test(value)) value = `https://${value}`;
                    const url = new URL(value);
                    if (url.protocol !== 'https:' || !isAmazonCollectionHost(url.hostname)) {
                        throw new Error('Use an HTTPS Luna/Amazon Games URL.');
                    }
                    origin = url.origin;
                } catch (validationError) {
                    error.textContent = validationError.message || 'Enter a valid Amazon Games URL.';
                    return;
                }
            } else {
                const region = AMAZON_REGIONS.find(option => option.id === select.value);
                origin = region && region.origin;
            }

            if (!origin) {
                error.textContent = 'Choose your Amazon region first.';
                return;
            }
            GM_setValue(AMAZON_REGION_KEY, origin);
            overlay.remove();
            if (typeof onSave === 'function') onSave(origin);
        });

        actions.appendChild(cancel);
        actions.appendChild(save);
        panel.appendChild(title);
        panel.appendChild(description);
        panel.appendChild(select);
        panel.appendChild(customUrl);
        panel.appendChild(error);
        panel.appendChild(actions);
        overlay.appendChild(panel);
        document.body.appendChild(overlay);
    }

    function openAmazonCollectionTab() {
        const destination = getAmazonGamesCollectionUrl();
        if (destination) {
            window.open(destination, '_blank', 'noopener,noreferrer');
            return;
        }
        openAmazonRegionDialog(origin => {
            window.open(`${origin}/claims/my-collection`, '_blank', 'noopener,noreferrer');
        });
    }

    function registerAmazonRegionMenuCommand() {
        if (typeof GM_registerMenuCommand !== 'function') return;
        GM_registerMenuCommand('Set Amazon Games region', function () {
            openAmazonRegionDialog();
        });
    }

    function scanAmazonCollectionBadges() {
        if (!isAmazonGamesPage()) return;
        document.querySelectorAll('[data-a-target="accordion_entry"]').forEach(function (entry) {
            const titleElement = entry.querySelector('h3[title], h3');
            const title = titleElement && (titleElement.getAttribute('title') || titleElement.textContent.trim());
            if (titleElement && title) addCrossStoreBadgesBesideTitle(titleElement, title);
        });
    }

    async function findAmazonCollectionGame(title, onProgress) {
        const comparison = getComparisonTitle(title);
        function findVisibleTitle() {
            return [...document.querySelectorAll('[data-a-target="accordion_entry"]')].find(entry => {
                const heading = entry.querySelector('h3[title], h3');
                const value = heading?.getAttribute('title') || heading?.textContent || '';
                return value && getComparisonTitle(value) === comparison;
            });
        }
        const flyout = await openAmazonPeriodMenu();
        const periods = [...new Set([...flyout.querySelectorAll('button[data-type]')].map(button => button.dataset.type))];
        const original = getAmazonSelectedPeriod();
        if (!original) throw new Error('The collection period could not be determined.');
        // Close the menu after reading it, then use existing selection and paging helpers.
        const dropdown = document.querySelector('[data-a-target="time-window-filter-dropdown"]')?.closest('button');
        if (dropdown && flyout.getClientRects().length) dropdown.click();
        let found = null;
        try {
            for (const period of [original, ...periods.filter(value => value !== original)]) {
                onProgress('Searching Amazon Games for “' + title + '” (' + period + ')…');
                if (getAmazonSelectedPeriod() !== period) await selectAmazonPeriod(period);
                else await delay(500);
                for (let batch = 0; batch < 200; batch++) {
                    found = findVisibleTitle();
                    if (found) break;
                    if (!(await loadNextAmazonBatch())) break;
                }
                if (found) {
                    found.scrollIntoView({ block:'center', behavior:'smooth' });
                    found.style.outline = '3px solid #f0a42b';
                    found.style.outlineOffset = '-3px';
                    onProgress('Found “' + title + '” in your Amazon Games collection.');
                    return true;
                }
            }
            onProgress('No matching collection entry found for “' + title + '”.');
            return false;
        } finally {
            if (!found && getAmazonSelectedPeriod() !== original) await selectAmazonPeriod(original);
        }
    }

    function createAmazonSyncUI() {
        if (document.getElementById('steam-amazon-sync-wrapper') || !document.body) return;

        const wrapper = document.createElement('div');
        wrapper.id = 'steam-amazon-sync-wrapper';
        wrapper.style.cssText = `
            position: fixed;
            right: 20px;
            bottom: 20px;
            z-index: 999999;
            width: min(320px, calc(100vw - 40px));
            padding: 12px;
            box-sizing: border-box;
            border: 1px solid #5b3a91;
            border-radius: 6px;
            background: #17121f;
            color: #fff;
            box-shadow: 0 8px 24px rgba(0, 0, 0, .55);
            font: 12px/1.4 -apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif;
        `;

        const heading = document.createElement('div');
        heading.textContent = 'Amazon Games Ownership';
        heading.style.cssText = 'font-size:14px;font-weight:700;margin-bottom:4px;';

        const status = document.createElement('div');
        function updateSavedStatus() {
            const library = getAmazonLibrary();
            status.textContent = `Region: ${getAmazonRegionLabel()} · Saved titles: ${library.length} · Last sync: ${formatSyncDate(getAmazonSyncTime())}`;
        }
        updateSavedStatus();
        status.style.cssText = 'color:#c6bdce;margin-bottom:9px;';

        const regionButton = document.createElement('button');
        regionButton.type = 'button';
        regionButton.textContent = 'Change Amazon region';
        regionButton.style.cssText = 'padding:0;border:0;background:none;color:#ffd27a;text-decoration:underline;cursor:pointer;margin-bottom:9px;';
        regionButton.addEventListener('click', function () {
            openAmazonRegionDialog(updateSavedStatus);
        });

        const syncButtons = document.createElement('div');
        syncButtons.style.cssText = 'display:flex;gap:8px;';
        const quickSyncButton = document.createElement('button');
        quickSyncButton.type = 'button';
        quickSyncButton.textContent = 'Quick Sync';
        const fullSyncButton = document.createElement('button');
        fullSyncButton.type = 'button';
        fullSyncButton.textContent = 'Full Sync';
        [quickSyncButton, fullSyncButton].forEach(button => {
            button.style.cssText = 'flex:1;padding:8px 7px;border:1px solid #f0a42b;border-radius:4px;background:#f0a42b;color:#201407;font-weight:700;cursor:pointer;';
        });
        syncButtons.appendChild(quickSyncButton);
        syncButtons.appendChild(fullSyncButton);

        async function runSync(isFullSync) {
            quickSyncButton.disabled = true;
            fullSyncButton.disabled = true;
            quickSyncButton.textContent = 'Syncing…';
            try {
                const result = await syncAmazonLibraryFromAllPeriods({
                    isFullSync,
                    onProgress: message => {
                        status.textContent = message;
                    }
                });
                const added = result.addedCount === 1 ? '1 new title' : `${result.addedCount} new titles`;
                if (result.isSmart) {
                    status.textContent = result.stoppedAtExisting
                        ? `Quick sync complete. Added ${added}; stopped at a previously synced title across ${result.periodCount} period(s).`
                        : `Quick sync complete. Added ${added} across ${result.periodCount} period(s); no older saved title was reached.`;
                } else if (isFullSync) {
                    status.textContent = `Full sync complete. Added ${added} across ${result.periodCount} period(s).`;
                } else {
                    status.textContent = `No Amazon titles were saved yet, so Quick Sync completed an initial full scan. Saved ${result.library.length} title(s).`;
                }
            } catch (error) {
                status.textContent = error.message || String(error);
            } finally {
                quickSyncButton.disabled = false;
                fullSyncButton.disabled = false;
                quickSyncButton.textContent = 'Quick Sync';
                fullSyncButton.textContent = 'Full Sync';
            }
        }

        function startSync() {
            const origin = getAmazonRegionOrigin();
            if (!origin) {
                openAmazonRegionDialog(selectedOrigin => {
                    updateSavedStatus();
                    if (selectedOrigin !== location.origin) {
                        window.location.assign(`${selectedOrigin}/claims/my-collection`);
                    } else {
                        runSync(false);
                    }
                });
            } else if (origin !== location.origin) {
                window.location.assign(`${origin}/claims/my-collection`);
            } else {
                runSync(false);
            }
        }

        quickSyncButton.addEventListener('click', startSync);
        fullSyncButton.addEventListener('click', function () {
            const origin = getAmazonRegionOrigin();
            if (!origin) {
                openAmazonRegionDialog(selectedOrigin => {
                    updateSavedStatus();
                    if (selectedOrigin !== location.origin) {
                        window.location.assign(`${selectedOrigin}/claims/my-collection`);
                    } else {
                        runSync(true);
                    }
                });
            } else if (origin !== location.origin) {
                window.location.assign(`${origin}/claims/my-collection`);
            } else {
                runSync(true);
            }
        });

        wrapper.appendChild(heading);
        wrapper.appendChild(status);
        wrapper.appendChild(regionButton);
        wrapper.appendChild(syncButtons);
        document.body.appendChild(wrapper);

        const searchTitle = new URLSearchParams(location.hash.slice(1)).get('ownership-search');
        if (searchTitle) {
            quickSyncButton.disabled = true;
            fullSyncButton.disabled = true;
            regionButton.disabled = true;
            status.textContent = 'Searching your Amazon Games collection…';
            const runSearch = async () => {
                try {
                    // The collection is client-rendered; wait for its filter before using it.
                    for (let attempt = 0; attempt < 30 && !document.querySelector('[data-a-target="time-window-filter-dropdown"], button[data-a-target="amazon-dropdown-header-interactable"][aria-label^="Filter by collected in"]'); attempt++) await delay(500);
                    await findAmazonCollectionGame(searchTitle, message => { status.textContent = message; });
                } catch (error) {
                    status.textContent = 'Amazon search could not finish: ' + (error.message || String(error));
                } finally {
                    quickSyncButton.disabled = false;
                    fullSyncButton.disabled = false;
                    regionButton.disabled = false;
                }
            };
            runSearch();
            return;
        }

        if (!getAmazonRegionOrigin()) {
            openAmazonRegionDialog(selectedOrigin => {
                updateSavedStatus();
                if (selectedOrigin !== location.origin) {
                    window.location.assign(`${selectedOrigin}/claims/my-collection`);
                }
            });
        }
    }

    function getEpicSearchUrl(title) {
        return `https://store.epicgames.com/en-US/browse?q=${encodeURIComponent(title || '')}`;
    }

    function getGogSearchUrl(title) {
        return `https://www.gog.com/en/games?query=${encodeURIComponent(title || '')}`;
    }

    // Epic must use GM_xmlhttpRequest rather than fetch().
    // Epic's endpoint does not provide the CORS header needed by fetch().
    function fetchEpicPage(nextPageToken, onSuccess, onError) {
        let url =
            EPIC_API_URL +
            '?count=100' +
            '&sortDir=DESC' +
            '&sortBy=DATE' +
            '&locale=en-US';

        if (nextPageToken) {
            url +=
                '&nextPageToken=' +
                encodeURIComponent(nextPageToken);
        }

        GM_xmlhttpRequest({
            method: 'GET',
            url: url,
            timeout: 20000,
            anonymous: false,

            headers: {
                'Accept': 'application/json, text/plain, */*',
                'X-Requested-With': 'XMLHttpRequest',
                'Referer': 'https://accounts.epicgames.com/'
            },

            onload: function (response) {
                if (response.status < 200 || response.status >= 300) {
                    console.error(
                        '[Steam → Epic] HTTP error:',
                        response.status,
                        response.responseText
                    );

                    onError(
                        `Epic returned HTTP ${response.status}`
                    );
                    return;
                }

                try {
                    const json = JSON.parse(response.responseText);
                    onSuccess(json);
                } catch (error) {
                    console.error(
                        '[Steam → Epic] Invalid response:',
                        response.responseText
                    );

                    onError(
                        `Invalid Epic response: ${error.message}`
                    );
                }
            },

            onerror: function () {
                onError('Epic request failed');
            },

            ontimeout: function () {
                onError('Epic request timed out');
            }
        });
    }

    function syncEpicLibrary(options, onSuccessCb, onErrorCb) {
        let isFullSync = false;
        let onProgress = null;
        let onSuccess = onSuccessCb;
        let onError = onErrorCb;

        if (typeof options === 'function') {
            onProgress = options;
        } else if (options && typeof options === 'object') {
            isFullSync = !!options.isFullSync;
            onProgress = options.onProgress;
            if (options.onSuccess) onSuccess = options.onSuccess;
            if (options.onError) onError = options.onError;
        }

        const existingLibrary = getEpicPurchaseLibrary();
        const existingSet = new Set(existingLibrary.map(getStoredLibraryKey));
        const isSmart = !isFullSync && existingSet.size > 0;

        const newlyFoundGames = [];
        let page = 0;
        let shouldStop = false;
        let latestPurchase = null;

        function loadPage(nextPageToken) {
            page++;

            if (onProgress) {
                onProgress(
                    `Syncing Epic library (${isSmart ? 'Smart Mode' : 'Full Mode'})... page ${page}`
                );
            }

            fetchEpicPage(
                nextPageToken,
                function (data) {
                    if (!Array.isArray(data.orders)) {
                        if (onError) onError('Unexpected Epic response format');
                        return;
                    }

                    if (page === 1 && data.orders.length) {
                        const first = data.orders[0];
                        const title = first.items?.find(item => typeof item?.description === 'string')?.description?.trim();
                        const date = normalizePurchaseTimestamp(first.orderDate || first.createdAt || first.date);
                        if (title || date) latestPurchase = { title: title || '', date };
                    }

                    for (const order of data.orders) {
                        if (!Array.isArray(order.items)) continue;

                        for (const item of order.items) {
                            if (
                                !item ||
                                typeof item.description !== 'string'
                            ) {
                                continue;
                            }

                            const title = item.description.trim();
                            if (!title) continue;

                            const normalized = getLibraryKey(title);
                            if (!normalized) continue;

                            if (isSmart && existingSet.has(normalized)) {
                                shouldStop = true;
                                continue;
                            }

                            newlyFoundGames.push({
                                original: title,
                                normalized: normalized
                            });
                        }

                    }

                    if (!shouldStop && data.nextPageToken) {
                        loadPage(data.nextPageToken);
                        return;
                    }

                    let combined;
                    if (isSmart) {
                        combined = [...newlyFoundGames, ...existingLibrary];
                    } else {
                        combined = newlyFoundGames;
                    }

                    const unique = new Map();
                    combined.forEach(function (game) {
                        const libraryKey = getStoredLibraryKey(game);
                        if (libraryKey && !unique.has(libraryKey)) {
                            unique.set(libraryKey, game.original || game.normalized);
                        }
                    });

                    const finalLibrary = Array.from(unique.entries()).map(
                        function (entry) {
                            return {
                                normalized: entry[0],
                                original: entry[1]
                            };
                        }
                    );

                    GM_setValue(EPIC_LIBRARY_KEY, finalLibrary);
                    GM_setValue(EPIC_SYNC_TIME_KEY, Date.now());
                    if (latestPurchase) GM_setValue(EPIC_LAST_PURCHASE_KEY, latestPurchase);

                    console.log(
                        '[Steam → Epic] Sync complete:',
                        finalLibrary.length,
                        'titles'
                    );

                    if (onSuccess) {
                        onSuccess(getEpicLibrary(), newlyFoundGames.length, isSmart);
                    }
                },
                function (error) {
                    console.error('[Steam → Epic] Sync failed:', error);
                    if (onError) onError(error);
                }
            );
        }

        loadPage('');
    }


    // Code-redemption history is independent of purchases. Only save visible
    // product titles from labelled columns/fields; never save redemption codes.
    function isEpicRedemptionsPage() {
        return /\/account\/transactions\/code-redemptions\/?$/i.test(location.pathname);
    }

    function redemptionVisible(element) {
        return !!element && element.getClientRects().length > 0 &&
            getComputedStyle(element).visibility !== 'hidden';
    }

    function findEpicRedemptionTitles(root = document) {
        const titles = new Map();
        const titleHeader = /^(?:games?|products?|items?|offers?|name|title|description|redeemed product|redeemed item)(?:\s+(?:name|title|description))?$/i;
        function add(value) {
            const title = String(value || '').replace(/\s+/g, ' ').trim();
            if (!title || title.length > 200 || !/\p{L}/u.test(title) ||
                /^(?:code redemptions|no (?:results|redemptions|transactions)|loading|redeemed|completed|successful|pending|failed|unknown|n\/a)$/i.test(title) ||
                /^(?:[A-Z0-9]{4,}-){2,}[A-Z0-9]{4,}$/i.test(title) ||
                /^[A-Z0-9]{16,}$/i.test(title)) return;
            const key = removePurchasePrefix(normalizeTitle(title));
            if (key) titles.set(key, title);
        }
        for (const table of root.querySelectorAll('table, [role="table"], [role="grid"]')) {
            if (!redemptionVisible(table)) continue;
            const rows = [...table.querySelectorAll('tr, [role="row"]')];
            const headers = rows.find(row => row.querySelector('th, [role="columnheader"]'));
            if (!headers) continue;
            const column = [...headers.querySelectorAll('th, [role="columnheader"]')].findIndex(cell =>
                titleHeader.test(cell.textContent.trim().replace(/\s+/g, ' ')));
            if (column < 0) continue;
            for (const row of rows) {
                if (row === headers || !redemptionVisible(row)) continue;
                const cells = row.querySelectorAll('td, [role="cell"], [role="gridcell"]');
                if (cells[column]) add(cells[column].textContent);
            }
        }
        for (const element of root.querySelectorAll('[data-game-title], [data-product-title], [data-testid*="game-title" i], [data-testid*="product-title" i], [data-testid*="product-name" i], [data-testid*="item-title" i], [data-testid*="offer-title" i]')) {
            if (!redemptionVisible(element)) continue;
            add(element.getAttribute('data-game-title') || element.getAttribute('data-product-title') || element.textContent);
        }
        for (const element of root.querySelectorAll('[data-label], [data-column], [aria-label]')) {
            if (!redemptionVisible(element) || !element.closest('main, [role="main"], table, [role="table"], [role="grid"]')) continue;
            const label = element.getAttribute('data-label') || element.getAttribute('data-column') || element.getAttribute('aria-label') || '';
            if (titleHeader.test(label.trim()) && !element.matches('button, a, input, th, [role="columnheader"]')) add(element.textContent);
        }
        // Labelled definition lists, used by responsive transaction cards.
        for (const label of root.querySelectorAll('dt')) {
            if (redemptionVisible(label) && titleHeader.test(label.textContent.trim()) &&
                label.nextElementSibling?.matches('dd')) add(label.nextElementSibling.textContent);
        }
        return [...titles.values()];
    }

    function getEpicRedemptionNext(root = document) {
        const candidates = [...root.querySelectorAll('button, a, [role="button"]')].filter(el => {
            if (!redemptionVisible(el) || el.closest('[data-ownership-redemption-panel]')) return false;
            const name = [el.getAttribute('aria-label'), el.getAttribute('title'), el.textContent]
                .map(value => String(value || '').trim().replace(/\s+/g, ' '));
            return el.getAttribute('rel') === 'next' ||
                name.some(value => /^(?:next(?: page)?|load more(?: results| transactions| redemptions)?|show more(?: results| transactions| redemptions)?|go to next page)$/i.test(value));
        });
        if (candidates.length !== 1) return null;
        return candidates[0];
    }

    function mountEpicRedemptionSync(panelId, label, saveTitles) {
        if (!isEpicRedemptionsPage() || !document.body || document.getElementById(panelId)) return;
        const panel = document.createElement('div');
        panel.id = panelId;
        panel.dataset.ownershipRedemptionPanel = 'true';
        panel.style.cssText = 'position:fixed;right:16px;bottom:' + (panelId.includes('sg-') ? '146px' : '16px') + ';z-index:2147483640;width:300px;max-width:calc(100vw - 32px);box-sizing:border-box;padding:12px;border:1px solid #4f6b7f;border-radius:6px;background:#1b2838;color:#e1e8ee;font:13px/1.4 Arial,sans-serif;letter-spacing:normal;text-align:left;box-shadow:0 6px 18px #0007;';
        const heading = document.createElement('strong');
        heading.textContent = label;
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = 'Sync code redemptions';
        button.style.cssText = 'display:block;width:100%;margin:8px 0;padding:8px;border:1px solid #45657d;border-radius:4px;background:#263f54;color:#9bd8ff;font:600 13px/1.4 Arial,sans-serif;cursor:pointer;';
        const status = document.createElement('div');
        status.textContent = 'Sync the visible redemption history and follow Next or Load more when available.';
        panel.append(heading, button, status);
        document.body.appendChild(panel);
        const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
        button.addEventListener('click', async () => {
            if (document.documentElement.dataset.ownershipRedemptionScan) {
                status.textContent = 'Another redemption scan is in progress.';
                return;
            }
            document.documentElement.dataset.ownershipRedemptionScan = panelId;
            button.disabled = true;
            const seen = new Set();
            const collected = new Set();
            let pages = 0;
            try {
                for (let attempt = 0; attempt < 20 && !findEpicRedemptionTitles().length; attempt++) await pause(500);
                for (let page = 0; page < 200; page++) {
                    if (!isEpicRedemptionsPage()) throw new Error('You left the redemption page.');
                    const titles = findEpicRedemptionTitles();
                    const signature = JSON.stringify(titles);
                    if (!titles.length) throw new Error('No labelled product titles were found. Wait for the list to load, then try again.');
                    if (seen.has(signature)) throw new Error('The next page did not expose a new list.');
                    seen.add(signature);
                    for (const title of titles) collected.add(title);
                    saveTitles(titles); // merge each page; an interrupted scan never deletes entries
                    pages++;
                    status.textContent = 'Saved ' + collected.size + ' titles across ' + pages + ' page(s)…';
                    const next = getEpicRedemptionNext();
                    if (!next) {
                        status.textContent = 'Saved ' + collected.size + ' titles across ' + pages + ' page(s). If more pages exist, advance the list and click Sync again.';
                        return;
                    }
                    if (next.disabled || next.getAttribute('aria-disabled') === 'true' || next.hasAttribute('disabled')) {
                        status.textContent = 'Sync complete: ' + collected.size + ' titles across ' + pages + ' page(s).';
                        return;
                    }
                    next.click();
                    let changed = false;
                    for (let attempt = 0; attempt < 40; attempt++) {
                        await pause(400);
                        const updated = findEpicRedemptionTitles();
                        if (updated.length && JSON.stringify(updated) !== signature) {
                            await pause(400);
                            changed = true;
                            break;
                        }
                    }
                    if (!changed) throw new Error('The pagination control did not expose new titles. Advance manually and sync again.');
                }
                status.textContent = 'Saved ' + collected.size + ' titles. Page limit reached; continue manually if needed.';
            } catch (error) {
                status.textContent = 'Saved ' + collected.size + ' titles. ' + error.message;
            } finally {
                button.disabled = false;
                delete document.documentElement.dataset.ownershipRedemptionScan;
            }
        });
    }

    async function fetchGogPage(page) {
        const params = new URLSearchParams({
            mediaType:'1', page:String(page), sortBy:'date_purchased',
            hiddenFlag:'0', isUpdated:'0', hasHiddenProducts:'false'
        });
        let lastError;
        for (const endpoint of [GOG_API_URL,'https://www.gog.com/account/getFilteredProducts']) {
            try {
                const data = await requestGogJson(endpoint + '?' + params.toString());
                if (Array.isArray(data?.products)) return data;
                throw new Error('Invalid GOG library response');
            } catch (error) { lastError = error; }
        }
        throw lastError;
    }

    async function fetchGogGames(updateProgress, isFullSync) {
        const existingLibrary = getGogLibrary();
        const existingSet = new Set(existingLibrary.map(getStoredLibraryKey));
        const isSmart = !isFullSync && existingSet.size > 0;

        updateProgress(
            `Requesting GOG library (${isSmart ? 'Smart Mode' : 'Full Mode'})...`
        );

        const firstPage = await fetchGogPage(1);

        if (
            !firstPage ||
            !Array.isArray(firstPage.products)
        ) {
            throw new Error('GOG did not return a valid game library.');
        }

        const latestTitle = firstPage.products.find(p => p && p.isMovie !== true && p.isGame !== false && typeof p.title === 'string')?.title?.trim() || '';
        const products = [];
        let hitExisting = false;

        for (const product of firstPage.products) {
            if (!product || product.isMovie === true || product.isGame === false) continue;
            if (!product.title || typeof product.title !== 'string') continue;
            const norm = getLibraryKey(product.title);
            if (!norm) continue;

            if (isSmart && existingSet.has(norm)) {
                hitExisting = true;
                continue;
            }
            products.push(product);
        }

        const totalPages = Number(firstPage.totalPages) || 1;

        if (!hitExisting && totalPages > 1) {
            for (let page = 2; page <= totalPages; page++) {
                updateProgress(
                    `GOG library: page ${page} of ${totalPages}...`
                );

                const data = await fetchGogPage(page);

                if (data && Array.isArray(data.products)) {
                    for (const product of data.products) {
                        if (!product || product.isMovie === true || product.isGame === false) continue;
                        if (!product.title || typeof product.title !== 'string') continue;
                        const norm = getLibraryKey(product.title);
                        if (!norm) continue;

                        if (isSmart && existingSet.has(norm)) {
                            hitExisting = true;
                            continue;
                        }
                        products.push(product);
                    }
                }

                if (hitExisting) break;
            }
        }

        return { products, isSmart, latestTitle };
    }

    function extractGogLibrary(products) {
        const library = [];

        for (const product of products) {
            if (!product) continue;
            if (product.isMovie === true) continue;
            if (product.isGame === false) continue;

            if (
                !product.title ||
                typeof product.title !== 'string'
            ) {
                continue;
            }

            const title = product.title.trim();
            const normalized = getLibraryKey(title);
            if (!normalized) continue;

            library.push({
                original: title,
                normalized: normalized
            });
        }

        const unique = new Map();
        for (const game of library) {
            const libraryKey = getStoredLibraryKey(game);
            if (libraryKey && !unique.has(libraryKey)) {
                unique.set(libraryKey, game.original || game.normalized);
            }
        }

        return Array.from(unique.entries()).map(
            function ([normalized, original]) {
                return {
                    normalized: normalized,
                    original: original
                };
            }
        );
    }

    async function syncGogLibrary(options) {
        let isFullSync = false;
        let updateProgress = function () { };

        if (typeof options === 'function') {
            updateProgress = options;
        } else if (options && typeof options === 'object') {
            isFullSync = !!options.isFullSync;
            if (typeof options.onProgress === 'function') {
                updateProgress = options.onProgress;
            }
        }

        updateProgress('Downloading GOG library...');

        const { products, isSmart, latestTitle } =
            await fetchGogGames(updateProgress, isFullSync);

        const newlyExtracted = extractGogLibrary(products);
        const existingLibrary = getGogLibrary();

        let combined;
        if (isSmart && existingLibrary.length > 0) {
            combined = [...newlyExtracted, ...existingLibrary];
        } else {
            combined = newlyExtracted;
        }

        const unique = new Map();
        for (const game of combined) {
            const libraryKey = getStoredLibraryKey(game);
            if (libraryKey && !unique.has(libraryKey)) {
                unique.set(libraryKey, game.original || game.normalized);
            }
        }

        const library = Array.from(unique.entries()).map(
            function ([normalized, original]) {
                return {
                    normalized: normalized,
                    original: original
                };
            }
        );

        if (!library.length) {
            throw new Error(
                'GOG returned no owned games. Make sure you are logged in to GOG.'
            );
        }

        await GM_setValue(GOG_LIBRARY_KEY, library);
        await GM_setValue(GOG_SYNC_TIME_KEY, Date.now());
        if (latestTitle) {
            const date = await fetchGogLatestOrderDate();
            GM_setValue(GOG_LAST_PURCHASE_KEY, { title: latestTitle, date });
        }

        console.log(
            `[Steam → GOG] Sync complete: ${library.length} titles`
        );

        return {
            library: library,
            newCount: newlyExtracted.length,
            isSmart: isSmart
        };
    }

    function getSteamTitleElement() {
        return document.querySelector('.apphub_AppName');
    }

    function captureOriginalSteamTitle() {
        const element = getSteamTitleElement();
        if (!element) return null;

        if (!originalSteamTitle) {
            const clone = element.cloneNode(true);

            clone
                .querySelectorAll(
                    [
                        '#steam-ownership-indicator',
                        '#steam-epic-indicator',
                        '#steam-gog-indicator',
                        '#steam-amazon-indicator',
                        '#gg-deals-search-button'
                    ].join(', ')
                )
                .forEach(function (node) {
                    node.remove();
                });

            let text = clone.textContent.trim();

            text = text
                .replace(/Current:\s*[\d.,]+€?/gi, '')
                .replace(/Historical:\s*[\d.,]+€?/gi, '')
                .trim();

            if (text) {
                originalSteamTitle = text;
            }
        }

        return originalSteamTitle;
    }

    function createEditionInfoIcon(platform, matches) {
        if (!matches || matches.length === 0) return null;

        const storeName = platform === 'epic'
            ? 'Epic Games'
            : platform === 'gog'
                ? 'GOG'
                : 'Amazon Games';
        const accentColor = platform === 'epic'
            ? '#0074e4'
            : platform === 'gog'
                ? '#7a35d9'
                : '#f0a42b';
        const accentBorder = platform === 'epic'
            ? '#4aa3ff'
            : platform === 'gog'
                ? '#b185e8'
                : '#ffd27a';

        const btn = document.createElement('span');
        btn.className = `steam-${platform}-edition-info-btn`;
        btn.textContent = '?';
        btn.setAttribute('role', 'button');
        btn.setAttribute('tabindex', '0');
        btn.setAttribute('title', `Click or hover to view owned ${storeName} edition(s)`);
        btn.style.cssText = `
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 16px;
            height: 16px;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.08);
            border: 1px solid rgba(255, 255, 255, 0.25);
            color: #d2dbe3;
            font-family: Arial, "Helvetica Neue", Helvetica, sans-serif;
            font-size: 10.5px;
            font-weight: 700;
            line-height: 1;
            cursor: pointer;
            user-select: none;
            box-sizing: border-box;
            transition: all 0.15s ease;
            margin-left: 2px;
            flex-shrink: 0;
        `;

        let tooltipEl = null;

        function showTooltip() {
            if (tooltipEl) return;

            btn.style.background = accentColor;
            btn.style.borderColor = accentBorder;
            btn.style.color = '#ffffff';
            btn.style.transform = 'scale(1.15)';

            tooltipEl = document.createElement('div');
            tooltipEl.className = 'steam-ownership-edition-tooltip';
            tooltipEl.style.cssText = `
                position: fixed;
                background: #171d25;
                border: 1px solid #4f6b7f;
                border-radius: 5px;
                padding: 10px 12px;
                color: #e1e8ee;
                font-family: Arial, "Helvetica Neue", Helvetica, sans-serif;
                font-size: 12px;
                line-height: 1.45;
                box-shadow: 0 8px 24px rgba(0,0,0,0.75);
                z-index: 9999999;
                pointer-events: none;
                max-width: 320px;
                min-width: 180px;
                box-sizing: border-box;
                text-align: left;
            `;

            const header = document.createElement('div');
            header.style.cssText = `
                display: flex;
                align-items: center;
                gap: 5px;
                margin-bottom: 6px;
                padding-bottom: 5px;
                border-bottom: 1px solid rgba(255,255,255,0.1);
                font-size: 11px;
                font-weight: 800;
                text-transform: uppercase;
                letter-spacing: 0.5px;
                color: ${accentBorder};
            `;
            header.textContent = `${storeName} Library`;

            const subheader = document.createElement('div');
            subheader.style.cssText = `
                font-size: 10.5px;
                color: #8f98a0;
                margin-bottom: 6px;
            `;
            subheader.textContent =
                matches.length > 1
                    ? 'Owned editions / versions:'
                    : 'Owned edition / version:';

            const list = document.createElement('ul');
            list.style.cssText = `
                margin: 0;
                padding: 0 0 0 14px;
                list-style-type: disc;
                font-size: 11.5px;
            `;

            for (const m of matches) {
                const li = document.createElement('li');
                li.style.cssText = 'margin-bottom: 4px; color: #ffffff;';

                const titleSpan = document.createElement('span');
                titleSpan.textContent = m.original;
                titleSpan.style.fontWeight = '600';
                li.appendChild(titleSpan);

                if (m.edition) {
                    const edSpan = document.createElement('span');
                    edSpan.textContent = ` [${m.edition}]`;
                    edSpan.style.cssText = `color: ${accentBorder}; font-size: 10.5px; margin-left: 4px; font-weight: normal;`;
                    li.appendChild(edSpan);
                }

                list.appendChild(li);
            }

            tooltipEl.appendChild(header);
            tooltipEl.appendChild(subheader);
            tooltipEl.appendChild(list);
            document.body.appendChild(tooltipEl);

            const rect = btn.getBoundingClientRect();
            const tooltipRect = tooltipEl.getBoundingClientRect();

            let top = rect.bottom + 6;
            if (top + tooltipRect.height > window.innerHeight - 10) {
                top = Math.max(10, rect.top - tooltipRect.height - 6);
            }

            let left = rect.left + rect.width / 2 - tooltipRect.width / 2;
            if (left + tooltipRect.width > window.innerWidth - 10) {
                left = window.innerWidth - tooltipRect.width - 10;
            }
            if (left < 10) {
                left = 10;
            }

            tooltipEl.style.top = `${top}px`;
            tooltipEl.style.left = `${left}px`;
        }

        function hideTooltip() {
            if (tooltipEl) {
                tooltipEl.remove();
                tooltipEl = null;
            }
            btn.style.background = 'rgba(255, 255, 255, 0.08)';
            btn.style.borderColor = 'rgba(255, 255, 255, 0.25)';
            btn.style.color = '#d2dbe3';
            btn.style.transform = 'scale(1)';
        }

        btn.addEventListener('mouseenter', showTooltip);
        btn.addEventListener('mouseleave', hideTooltip);
        btn.addEventListener('focus', showTooltip);
        btn.addEventListener('blur', hideTooltip);

        btn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            if (tooltipEl) {
                hideTooltip();
            } else {
                showTooltip();
            }
        });

        document.addEventListener('click', function (e) {
            if (tooltipEl && !btn.contains(e.target)) {
                hideTooltip();
            }
        });

        return btn;
    }

    function formatOwnedVersions(matches, fallbackTitle) {
        const versions = (matches || []).map(match => {
            const title = match.original || fallbackTitle || '';
            if (!match.edition || normalizeTitle(title).includes(normalizeTitle(match.edition))) {
                return title;
            }
            return `${title} — ${match.edition}`;
        }).filter(Boolean);

        return versions.length > 0 ? versions.join('\n') : (fallbackTitle || 'Unknown version');
    }

    /*
     * Renders a single unified indicator on Steam Game Pages:
     * Owned: [Epic Icon] (?) [GOG Icon] (?)
     * Shows icon for store where owned, else X (or single X if not owned on both).
     * Includes a down arrow before Owned for store updater dropdown.
     */
    function checkGamePage() {
        const title = captureOriginalSteamTitle();
        const element = getSteamTitleElement();
        if (title && element) renderStorePageOwnedIndicator(element, title);
    }

    function isSteamPopup(element) {
        if (!element) return false;

        const popupSelectors = [
            '#search_suggestion_contents',
            '[role="listbox"]',
            '[class*="suggestion"]',
            '[class*="Suggestion"]',
            '[class*="autocomplete"]',
            '[class*="Autocomplete"]',
            '.store_hover',
            '.hover_box',
            '.hover_body',
            '.popup_block',
            '.popup_menu',
            '.store_tooltip',
            '.game_hover',
            '.search_result_row_hover',
            '[class*="hover_content"]',
            '[class*="HoverContent"]',
            '[class*="tooltip"]',
            '[class*="Tooltip"]'
        ];

        for (const selector of popupSelectors) {
            try {
                if (element.closest(selector)) {
                    return true;
                }
            } catch (_) { }
        }

        return false;
    }

    function cleanCardText(text) {
        if (!text) return null;

        let result = String(text)
            .replace(/\s+/g, ' ')
            .trim();

        result = result.replace(
            /\b\d+(?:[.,]\d{1,2})?\s*€\b/gi,
            ''
        );

        result = result.replace(
            /\b\d+(?:[.,]\d{1,2})?\s*(?:EUR|USD|GBP)\b/gi,
            ''
        );

        return result.replace(/\s+/g, ' ').trim();
    }

    function getTitleFromSlug(href) {
        if (!href) return null;

        const match = href.match(/\/app\/\d+\/([^/?#]+)/);
        if (!match) return null;

        let slug = match[1];

        try {
            slug = decodeURIComponent(slug);
        } catch (_) { }

        return cleanCardText(slug.replace(/_/g, ' '));
    }

    function getCardTitleFromAttributes(element) {
        const attributes = [
            'aria-label',
            'data-tooltip-text',
            'title'
        ];

        for (const attribute of attributes) {
            const value = element.getAttribute(attribute);
            const cleaned = cleanCardText(value);

            if (
                cleaned &&
                /^(in library|add to library|wishlist)$/i.test(cleaned)
            ) {
                continue;
            }

            if (
                cleaned &&
                cleaned.length > 1 &&
                cleaned.length < 150
            ) {
                return cleaned;
            }
        }

        return null;
    }

    function getCardTitleFromKnownElements(element) {
        const selectors = [
            '.search_name',
            '.tab_item_name',
            '.title',
            '.game_name',
            '.home_smallcap_title',
            '.home_smallcap2',
            '.salepreviewwidgets_Title',
            '.recommendation_name',
            '.recommendation_name_text',
            '.similar_grid_item_name',
            '.store_capsule .game_name',
            '.store_capsule .name'
        ];

        for (const selector of selectors) {
            const nodes = element.querySelectorAll(selector);

            for (const node of nodes) {
                const cleaned = cleanCardText(node.textContent);

                if (
                    cleaned &&
                    !/^(in library|add to library|wishlist)$/i.test(cleaned) &&
                    cleaned.length > 1 &&
                    cleaned.length < 150
                ) {
                    return cleaned;
                }
            }
        }

        return null;
    }

    function getCardTitleFromImage(element) {
        const images = element.querySelectorAll('img');

        for (const image of images) {
            const alt = cleanCardText(image.getAttribute('alt'));

            if (
                alt &&
                !/^(in library|add to library|wishlist)$/i.test(alt) &&
                alt.length > 1 &&
                alt.length < 150
            ) {
                return alt;
            }
        }

        return null;
    }

    function getCardTitle(element) {
        let title = getCardTitleFromKnownElements(element);
        if (title) return title;

        title = getCardTitleFromImage(element);
        if (title) return title;

        title = getCardTitleFromAttributes(element);
        if (title) return title;

        const link =
            element.matches && element.matches('a[href*="/app/"]')
                ? element
                : element.querySelector('a[href*="/app/"]');

        if (link) {
            title = getTitleFromSlug(link.getAttribute('href'));
            if (title) return title;
        }

        return null;
    }

    function getKnownSteamCards() {
        const selectors = [
            '.search_result_row',
            '.search_result_row_spacer',
            '.recommendation',
            '.recommendation_card',
            '.recommendation_card_container',
            '.game_area_recommendation',
            '.similar_grid_item',
            '.similar_grid',
            '.recommended_grid',
            '.small_cap',
            '.small_cap_hover',
            '.home_smallcap',
            '.store_capsule',
            '.dailydeal',
            '.tab_item',
            '.friendplaytime_game',
            '.specials_item',
            '.game_area_dlc_row',
            '.curator_recommendation',
            '.carousel_items > a'
        ];

        const elements = document.querySelectorAll(selectors.join(', '));
        return [...new Set(elements)];
    }

    function getCardFromAppLink(link) {
        if (!link) return null;
        if (isSteamPopup(link)) return null;

        const directKnownCard = link.closest(
            [
                '.search_result_row',
                '.recommendation',
                '.recommendation_card',
                '.recommendation_card_container',
                '.similar_grid_item',
                '.store_capsule',
                '.small_cap',
                '.home_smallcap',
                '.tab_item',
                '.dailydeal',
                '.specials_item',
                '.curator_recommendation'
            ].join(', ')
        );

        if (directKnownCard && !isSteamPopup(directKnownCard)) {
            return directKnownCard;
        }

        let current = link.parentElement;
        let bestCard = null;
        let bestArea = Infinity;

        for (let depth = 0; current && depth < 8; depth++) {
            if (isSteamPopup(current)) {
                return null;
            }

            const appLinks = current.querySelectorAll('a[href*="/app/"]');

            if (appLinks.length === 1) {
                const hasImage = !!current.querySelector('img');
                const hasTitle = !!current.querySelector(
                    '.title, .game_name, .search_name, .tab_item_name, [class*="Title"], [class*="title"]'
                );

                if (hasImage || hasTitle) {
                    const rect = current.getBoundingClientRect();
                    const width = rect.width;
                    const height = rect.height;

                    if (
                        width >= 80 &&
                        height >= 40 &&
                        width <= 900 &&
                        height <= 600
                    ) {
                        const area = width * height;
                        if (area < bestArea) {
                            bestArea = area;
                            bestCard = current;
                        }
                    }
                }
            }

            current = current.parentElement;
        }

        return bestCard;
    }

    function createCardBadge(platform, state, tooltip, editionWarning = null) {
        if (state !== 'owned') {
            return null;
        }

        const badge = document.createElement('span');
        badge.className = platform === 'epic'
            ? EPIC_CARD_BADGE_CLASS
            : platform === 'gog'
                ? GOG_CARD_BADGE_CLASS
                : platform === 'steam'
                    ? STEAM_CARD_BADGE_CLASS
                    : AMAZON_CARD_BADGE_CLASS;

        const label = platform === 'epic' ? 'Epic' : platform === 'gog' ? 'GOG' : platform === 'steam' ? 'Steam' : 'Amazon';
        badge.textContent = label;
        badge.title = tooltip;
        badge.setAttribute('role', 'button');
        badge.setAttribute('tabindex', '0');
        badge.setAttribute('aria-label', `${label} owned${editionWarning ? ', edition needs confirmation' : ''}. Click to view owned versions.`);
        if (editionWarning) {
            const questionMark = document.createElement('span');
            questionMark.textContent = '?';
            questionMark.setAttribute('aria-hidden', 'true');
            questionMark.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;width:12px;height:12px;margin-left:3px;border:1px solid currentColor;border-radius:50%;font-size:9px;line-height:1;font-weight:800;';
            badge.appendChild(questionMark);
        }
        const color = platform === 'amazon' ? '#f0a42b' : platform === 'steam' ? '#66c0f4' : '#67d46a';
        const textColor = platform === 'amazon' ? '#201407' : '#1b2838';

        badge.style.cssText = `
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 2px;
            box-sizing: border-box;
            height: 20px;
            min-width: 40px;
            padding: 0 7px;
            margin-left: 5px;
            margin-right: 4px;
            border-radius: 3px;
            border: 1px solid ${color};
            background: ${color};
            color: ${textColor};
            font-family: Arial,sans-serif;
            font-size: 10px;
            font-weight: 700;
            line-height: 18px;
            white-space: nowrap;
            pointer-events: auto;
            cursor: help;
            user-select: none;
            vertical-align: middle;
            z-index: 50;
        `;

        badge.addEventListener('click', function (event) {
            event.preventDefault();
            event.stopPropagation();
            toggleCardBadgeTooltip(badge, tooltip);
        });
        badge.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                event.stopPropagation();
                toggleCardBadgeTooltip(badge, tooltip);
            }
        });

        return badge;
    }

    function createOwnershipBadgeTooltip(platform, matches, fallbackTitle, pageTitle) {
        const storeName = platform === 'epic'
            ? 'Epic Games Store'
            : platform === 'gog'
                ? 'GOG'
                : platform === 'steam'
                    ? 'Steam'
                    : 'Amazon Games';
        const versionLines = (matches || []).map(match => {
            const title = match.original || fallbackTitle || 'Unknown title';
            const version = match.edition || 'edition not specified in the saved store title';
            return `• ${title} — ${version}`;
        });
        const libraryDetails = versionLines.length > 0
            ? versionLines.join('\n')
            : (fallbackTitle || 'Unknown title');
        const editionWarning = getEditionMatchWarning(pageTitle, matches);
        return `${storeName} library match:\n${libraryDetails}\nMatched page title: ${pageTitle || fallbackTitle || 'Unknown title'}${editionWarning ? `\n? ${editionWarning}` : ''}`;
    }

    function getEditionMatchWarning(pageTitle, matches) {
        const pageEdition = pageTitle
            ? detectEditionName(pageTitle, getComparisonTitle(pageTitle))
            : null;
        if (!pageEdition) return null;

        const matchingStoreEdition = (matches || []).some(match =>
            match.edition && normalizeTitle(match.edition) === normalizeTitle(pageEdition)
        );
        return matchingStoreEdition
            ? null
            : `The page lists ${pageEdition}, but the saved store title does not confirm that edition.`;
    }

    function getCrossStoreMatches(title) {
        const comparisonTitle = getComparisonTitle(title);
        const currentStore = getCurrentStorePlatform();
        return {
            steam: currentStore !== 'steam' && isSteamCacheValid() ? findSteamOwnedMatches(comparisonTitle) : [],
            epic: currentStore !== 'epic' ? findEpicOwnedMatches(comparisonTitle) : [],
            gog: currentStore !== 'gog' && isGogCacheValid() ? findGogOwnedMatches(comparisonTitle) : [],
            amazon: currentStore !== 'amazon' && isAmazonCacheValid() ? findAmazonOwnedMatches(comparisonTitle) : []
        };
    }

    function createCrossStoreBadgeGroup(title, matches, className) {
        const group = document.createElement('span');
        group.className = className;
        group.style.cssText = 'display:inline-flex;align-items:center;gap:4px;pointer-events:auto;';

        [['steam', matches.steam || []], ['epic', matches.epic], ['gog', matches.gog], ['amazon', matches.amazon]].forEach(function ([platform, ownedMatches]) {
            if (!ownedMatches.length) return;
            const badge = createCardBadge(
                platform,
                'owned',
                createOwnershipBadgeTooltip(platform, ownedMatches, null, title),
                getEditionMatchWarning(title, ownedMatches)
            );
            if (badge) {
                badge.style.margin = '0';
                group.appendChild(badge);
            }
        });
        return group.children.length ? group : null;
    }

    function addCrossStoreBadgesBesideTitle(titleElement, title) {
        if (!titleElement || !title) return false;
        const matches = getCrossStoreMatches(title);
        const group = createCrossStoreBadgeGroup(title, matches, 'steam-cross-store-inline-badges');
        const existing = titleElement.nextElementSibling;
        if (existing && existing.classList.contains('steam-cross-store-inline-badges')) existing.remove();
        if (!group) return false;
        titleElement.insertAdjacentElement('afterend', group);
        return true;
    }

    function addCrossStoreBadgesOverImage(card, title) {
        if (!card || !title) return false;
        const matches = getCrossStoreMatches(title);
        const group = createCrossStoreBadgeGroup(title, matches, 'steam-cross-store-image-badges');
        const existing = card.querySelector('.steam-cross-store-image-badges');
        if (existing) existing.remove();
        if (!group) return false;

        const image = card.querySelector('img');
        if (!image) return false;
        const imageLink = image.closest('a') || image.parentElement;
        if (!imageLink) return false;
        const computed = window.getComputedStyle(imageLink);
        if (computed.position === 'static') imageLink.style.position = 'relative';
        group.style.cssText += 'position:absolute;left:6px;top:6px;z-index:100;flex-wrap:wrap;max-width:calc(100% - 12px);';
        imageLink.appendChild(group);
        return true;
    }

    function getStoreListingCard(link, hrefPattern) {
        const cardSelector = [
            '[data-testid*="product"]', '[data-testid*="tile"]', '[data-game-title]',
            '[class*="ProductCard"]', '[class*="product-card"]', '[class*="productCard"]',
            '[class*="ProductTile"]', '[class*="product-tile"]', '[class*="game-card"]',
            '[class*="GameCard"]', '[class*="catalog-item"]'
        ].join(', ');
        let card = link.closest(cardSelector);
        if (card && card.querySelector('img')) return card;

        let ancestor = link.parentElement;
        for (let depth = 0; ancestor && depth < 10; depth++, ancestor = ancestor.parentElement) {
            const productLinks = [...ancestor.querySelectorAll('a[href]')]
                .filter(candidate => hrefPattern.test(new URL(candidate.href, location.href).pathname));
            const productPaths = new Set(productLinks.map(candidate => new URL(candidate.href, location.href).pathname));
            if (productPaths.size === 1 && ancestor.querySelector('img')) return ancestor;
        }
        return null;
    }

    function getStoreListingTitle(card, link, platform) {
        const fromData = card.getAttribute('data-game-title') ||
            card.getAttribute('data-game-name') ||
            card.getAttribute('aria-label');
        if (cleanCardText(fromData)) return cleanCardText(fromData);

        const titleElement = card.querySelector('h2, h3, h4, [class*="product-title"], [class*="ProductTitle"], [class*="game-title"], [class*="GameTitle"], [class*="title"]');
        if (titleElement && cleanCardText(titleElement.textContent)) return cleanCardText(titleElement.textContent);

        const imageAlt = card.querySelector('img')?.getAttribute('alt');
        if (cleanCardText(imageAlt)) return cleanCardText(imageAlt);
        const linkTitle = getCardTitleFromAttributes(link) || cleanCardText(link.textContent);
        if (linkTitle) return linkTitle;

        const pattern = platform === 'epic' ? /\/p\/([^/]+)/i : /\/game\/([^/]+)/i;
        const slug = new URL(link.href, location.href).pathname.match(pattern);
        if (!slug) return null;
        try {
            return cleanCardText(decodeURIComponent(slug[1]).replace(/[-_]/g, ' '));
        } catch (_) {
            return cleanCardText(slug[1].replace(/[-_]/g, ' '));
        }
    }

    function isSearchSuggestionArea(element) {
        return !!element?.closest('#search_suggestion_contents, [role="listbox"], [class*="suggestion"], [class*="Suggestion"], [class*="autocomplete"], [class*="Autocomplete"]');
    }

    function scanCrossStoreImageCards() {
        const host = location.hostname;
        let platform = '';
        let hrefPattern = null;
        if (host === 'store.epicgames.com') {
            platform = 'epic';
            hrefPattern = /\/p\/[^/]+/i;
        } else if (host === 'www.gog.com' || host === 'gog.com' || host === 'embed.gog.com') {
            platform = 'gog';
            hrefPattern = /\/game\/[^/]+/i;
        }
        if (!platform) return;

        const seenCards = new Set();
        document.querySelectorAll('a[href]').forEach(function (link) {
            if (!hrefPattern.test(new URL(link.href, location.href).pathname)) return;
            if (isSearchSuggestionArea(link)) return;
            if (link.closest('.steam-cross-store-image-badges, .steam-cross-store-inline-badges')) return;
            const card = getStoreListingCard(link, hrefPattern);
            if (!card || seenCards.has(card)) return;
            seenCards.add(card);
            const title = getStoreListingTitle(card, link, platform);
            if (title && title.length < 150) addCrossStoreBadgesOverImage(card, title);
        });
    }

    // Shared menu for all product pages: explicit fonts, line height, padding and size
    // prevent host storefront styles from squeezing or stretching the controls.
    // A single, isolated set of sync controls, shared by every ownership panel.
    // Shadow DOM prevents global storefront styles from changing button spacing.
    function createOwnershipSyncMenu(embedded = false) {
        const menu = document.createElement('div');
        menu.className = 'ownership-shared-sync-menu';
        menu.style.cssText = embedded
            ? 'all:initial;display:block;width:100%;box-sizing:border-box;'
            : 'all:initial;position:absolute;top:calc(100% + 6px);left:0;z-index:99999;display:none;width:272px;max-width:calc(100vw - 24px);box-sizing:border-box;';
        const root = menu.attachShadow({ mode: 'open' });
        const style = document.createElement('style');
        style.textContent = [
            ':host { font: 12px/1.4 Arial,sans-serif; color:#e1e8ee; letter-spacing:normal; text-transform:none; text-align:left; }',
            '* { box-sizing:border-box; }',
            '.sync-body { width:100%; font:12px/1.4 Arial,sans-serif; letter-spacing:normal; text-align:left; white-space:normal; }',
            '.sync-body.popup { padding:10px; background:#1b2838; border:1px solid #4f6b7f; border-radius:5px; box-shadow:0 6px 18px #0009; }',
            '.sync-heading { margin:2px 0 10px; color:#8f98a0; font:700 11px/1.4 Arial,sans-serif; letter-spacing:.5px; text-transform:uppercase; }',
            '.sync-card { appearance:none; display:grid; grid-template-columns:minmax(0,1fr) 16px; align-items:center; gap:8px; width:100%; min-height:48px; margin:0 0 6px; padding:7px 8px; border:1px solid var(--card-border); border-radius:4px; background:var(--card-bg); color:var(--card-color); font:normal 12px/1.4 Arial,sans-serif; letter-spacing:normal; text-align:left; cursor:pointer; }',
            '.sync-card:hover { filter:brightness(1.13); }',
            '.sync-card:focus-visible, .sync-setting:focus-visible { outline:2px solid #a7d8ff; outline-offset:1px; }',
            '.sync-text { display:flex; flex-direction:column; gap:2px; min-width:0; margin:0; padding:0; }',
            '.sync-title { display:block; margin:0; padding:0; color:inherit; font:600 13px/1.35 Arial,sans-serif; letter-spacing:normal; }',
            '.sync-detail { display:block; margin:0; padding:0; color:#a6b0ba; font:400 10.5px/1.35 Arial,sans-serif; letter-spacing:normal; }',
            '.sync-icon { display:block; margin:0; padding:0; color:inherit; font:normal 14px/1 Arial,sans-serif; text-align:center; }',
            '.sync-setting { appearance:none; display:block; width:100%; margin:0 0 6px; padding:2px 0; border:0; background:none; color:var(--setting-color); font:400 11px/1.4 Arial,sans-serif; letter-spacing:normal; text-align:left; text-decoration:underline; cursor:pointer; }',
            '.sync-setting:last-child { margin-bottom:0; }'
        ].join('\n');
        const body = document.createElement('div');
        body.className = 'sync-body' + (embedded ? '' : ' popup');
        const heading = document.createElement('div');
        heading.className = 'sync-heading';
        heading.textContent = 'Sync to Database';
        body.appendChild(heading);
        root.append(style, body);
        const updates = [];

        function addCard(label, detail, color, background, border, iconText, action, tooltip) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'sync-card';
            button.style.setProperty('--card-color', color);
            button.style.setProperty('--card-bg', background);
            button.style.setProperty('--card-border', border);
            const text = document.createElement('span');
            text.className = 'sync-text';
            const title = document.createElement('span');
            title.className = 'sync-title';
            title.textContent = label;
            const subtitle = document.createElement('span');
            subtitle.className = 'sync-detail';
            const icon = document.createElement('span');
            icon.className = 'sync-icon';
            icon.setAttribute('aria-hidden', 'true');
            icon.textContent = iconText;
            text.append(title, subtitle);
            button.append(text, icon);
            button.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); action(); });
            body.appendChild(button);
            updates.push(() => {
                const next = detail();
                if (subtitle.textContent !== next) subtitle.textContent = next;
                if (tooltip) button.title = tooltip();
            });
        }
        function addSetting(label, color, action) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'sync-setting';
            button.style.setProperty('--setting-color', color);
            const refreshLabel = () => {
                const next = typeof label === 'function' ? label() : label;
                if (button.textContent !== next) button.textContent = next;
            };
            updates.push(refreshLabel);
            button.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); action(); });
            body.appendChild(button);
        }
        const last = (getTime, getLibrary) => () => 'Last: ' + formatSyncDate(getTime()) + ' (' + getLibrary().length + ' games)';
        addCard('Sync Steam library', last(getSteamSyncTime, getSteamLibrary), '#9bd8ff', '#1c2c39', '#45657d', '↻', () => startSteamLibrarySync(message => { menu._ownershipRefresh(); window.alert(message); }));
        addSetting('Choose Steam sync method', '#9bd8ff', () => openSteamSyncSettingsDialog());
        addCard('Update Epic Store', last(getEpicSyncTime, getEpicLibrary), '#67c1f5', '#213244', '#334d66', '↗', () => openDirectTab(EPIC_TRANSACTIONS_URL), () => 'Last purchase: ' + formatPurchaseDisplay(getEpicLastPurchase()));
        addSetting('Sync Epic code redemptions', '#67c1f5', () => openDirectTab(EPIC_REDEMPTIONS_URL));
        addCard('Update GOG Store', last(getGogSyncTime, getGogLibrary), '#c499f5', '#2a203b', '#4c376c', '↗', () => openDirectTab(GOG_LIBRARY_URL), () => 'Latest library title / order date: ' + formatPurchaseDisplay(getGogLastPurchase()));
        addCard('Sync Amazon Games', last(getAmazonSyncTime, getAmazonLibrary), '#ffd27a', '#382a17', '#78551e', '↗', openAmazonCollectionTab);
        addSetting(() => 'Change Amazon region (' + getAmazonRegionLabel() + ')', '#ffd27a', () => openAmazonRegionDialog());
        if (!embedded) addSetting('Ownership settings', '#9bd8ff', openPageSettings);
        menu._ownershipRefresh = () => updates.forEach(update => update());
        menu._ownershipRefresh();
        return menu;
    }

    function createStorePageSyncDropdown() {
        const wrapper = document.createElement('span');
        wrapper.style.cssText = 'position:relative;display:inline-flex;align-items:center;flex:none;letter-spacing:normal;';
        const button = document.createElement('button');
        button.type = 'button';
        button.title = 'Sync libraries and view sync timestamps';
        button.setAttribute('aria-label', button.title);
        button.setAttribute('aria-expanded', 'false');
        button.style.cssText = 'all:initial;display:inline-flex !important;align-items:center !important;justify-content:center !important;box-sizing:border-box !important;width:20px !important;height:20px !important;padding:0 !important;margin:0 !important;border:1px solid rgba(120,145,170,.65) !important;border-radius:3px !important;background:rgba(70,90,115,.22) !important;cursor:pointer;flex:none;';
        const chevron = document.createElement('span');
        chevron.setAttribute('aria-hidden', 'true');
        chevron.style.cssText = 'all:initial;display:block !important;visibility:visible !important;opacity:1 !important;box-sizing:border-box !important;width:7px !important;height:7px !important;flex:none !important;border:0 !important;border-right:2px solid #79a8d8 !important;border-bottom:2px solid #79a8d8 !important;transform:translateY(-2px) rotate(45deg) !important;';
        button.appendChild(chevron);
        const menu = createOwnershipSyncMenu();
        button.addEventListener('click', event => {
            event.preventDefault();
            event.stopPropagation();
            const open = menu.style.display !== 'block';
            menu.style.display = open ? 'block' : 'none';
            button.setAttribute('aria-expanded', String(open));
            if (open) {
                menu._ownershipRefresh();
                menu.style.left = '0';
                const rect = menu.getBoundingClientRect();
                if (rect.right > window.innerWidth - 8) menu.style.left = Math.min(0, window.innerWidth - 8 - rect.right) + 'px';
            }
        });
        menu.addEventListener('click', event => event.stopPropagation());
        const closeMenu = () => { menu.style.display = 'none'; button.setAttribute('aria-expanded', 'false'); };
        document.addEventListener('click', closeMenu);
        wrapper._steamStoreDropdownCleanup = () => document.removeEventListener('click', closeMenu);
        wrapper.append(button, menu);
        return wrapper;
    }

    // A visible, positive native ownership signal can confirm the current store
    // even if its saved library is missing or outdated. Never interpret absence
    // of an ownership control as proof that a game is not owned.
    function hasNativeSteamOwnership() {
        return [...document.querySelectorAll('.game_area_already_owned, .already_in_library, [data-testid*="in-library" i]')].some(element =>
            redemptionVisible(element) && /\b(?:in (?:your |my )?(?:steam )?library|already own|already in your library)\b/i.test(element.textContent || '')
        );
    }

    function hasNativeGogOwnership() {
        return [...document.querySelectorAll('button, a, [role="button"], [class*="in-library" i], [class*="in_library" i], [data-testid*="library" i]')].some(element =>
            redemptionVisible(element) && !element.closest('#steam-ownership-indicator, header, nav, footer') &&
            [element.textContent, element.getAttribute('aria-label')].some(value => /^(?:in library|go to my library)$/i.test(String(value || '').replace(/\s+/g, ' ').trim()))
        );
    }

    function getProductOwnershipMatches(title) {
        const comparison = getComparisonTitle(title);
        const matches = {
            steam: findSteamOwnedMatches(comparison), epic: findEpicOwnedMatches(comparison),
            gog: findGogOwnedMatches(comparison), amazon: findAmazonOwnedMatches(comparison)
        };
        let nativeStore = null;
        if (isSteamPage() && hasNativeSteamOwnership()) nativeStore = 'steam';
        else if (isEpicProductPage() && hasNativeEpicOwnership()) {
            nativeStore = 'epic';
            saveEpicSupplementalTitles([title]);
        } else if (isGogPage() && isGogProductPage() && hasNativeGogOwnership()) nativeStore = 'gog';
        if (nativeStore) {
            const verified = { original: title, edition: detectEditionName(title, comparison), matchType: 'native' };
            if (!matches[nativeStore].some(match => getLibraryKey(match.original) === getLibraryKey(title))) matches[nativeStore].unshift(verified);
        }
        return matches;
    }

    function getOwnershipCoverage() {
        return [
            ['Steam', isSteamCacheValid()], ['Epic', isEpicCacheValid()],
            ['GOG', isGogCacheValid()], ['Amazon', isAmazonCacheValid()]
        ].filter(([, valid]) => !valid).map(([name]) => name);
    }

    function createOwnershipStatusBadge() {
        const missing = getOwnershipCoverage();
        const needsSync = missing.length > 0;
        const badge = document.createElement('span');
        badge.className = 'ownership-status-badge';
        badge.textContent = needsSync ? 'Sync needed' : 'Not owned';
        badge.title = needsSync
            ? 'No confirmed ownership match. Sync or update: ' + missing.join(', ') + '.'
            : 'No matching title in your recently synced Steam, Epic, GOG or Amazon Games libraries.';
        badge.setAttribute('aria-label', badge.title);
        badge.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;min-height:20px;padding:0 7px;border-radius:3px;box-sizing:border-box;font:600 11px/1.3 Arial,sans-serif;white-space:nowrap;letter-spacing:normal;' +
            (needsSync ? 'background:#f4d28c;color:#573900;border:1px solid #d5ab52;' : 'background:#d6dbe0;color:#46515b;border:1px solid #aeb8c1;');
        return badge;
    }

    function getProductStoreSearchUrl(platform, title) {
        if (platform === 'steam') return 'https://store.steampowered.com/search/?term=' + encodeURIComponent(title);
        if (platform === 'epic') return getEpicSearchUrl(title);
        if (platform === 'gog') return getGogSearchUrl(title);
        if (platform === 'amazon') {
            const base = getAmazonGamesCollectionUrl();
            return base ? base + '#ownership-search=' + encodeURIComponent(title) : '';
        }
        return '';
    }

    function openProductStoreSearch(platform, title) {
        const url = getProductStoreSearchUrl(platform, title);
        if (url) openDirectTab(url);
        else if (platform === 'amazon') openAmazonRegionDialog(origin => openDirectTab(origin + '/claims/my-collection#ownership-search=' + encodeURIComponent(title)));
    }

    function createProductStoreBadges(title, matches) {
        const group = document.createElement('span');
        group.className = 'steam-store-page-owned-badges';
        group.style.cssText = 'display:inline-flex;align-items:center;gap:4px;flex-wrap:wrap;';
        const stores = [
            ['steam', 'Steam', '#66c0f4', '#163246'], ['epic', 'Epic', '#67d46a', '#153b25'],
            ['gog', 'GOG', '#b690ef', '#281845'], ['amazon', 'Amazon', '#f0a42b', '#201407']
        ];
        for (const [platform, label, background, color] of stores) {
            const owned = matches[platform] || [];
            if (!owned.length) continue;
            const searchTitle = owned[0].original || title;
            const link = document.createElement('a');
            link.href = getProductStoreSearchUrl(platform, searchTitle) || '#';
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            link.textContent = label;
            const tooltip = createOwnershipBadgeTooltip(platform, owned, null, title);
            link.title = 'Search ' + label + ' for ' + searchTitle + '\n' + tooltip;
            link.setAttribute('aria-label', 'Search ' + label + ' for ' + searchTitle);
            link.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:20px;padding:0 7px;border-radius:3px;background:' + background + ';border:1px solid ' + background + ';color:' + color + ';font:700 11px/1.3 Arial,sans-serif;text-decoration:none;letter-spacing:normal;white-space:nowrap;cursor:pointer;';
            link.addEventListener('click', event => { event.preventDefault(); event.stopPropagation(); openProductStoreSearch(platform, searchTitle); });
            group.appendChild(link);
            // Separate edition information from the store search action.
            if (owned.length > 1 || getEditionMatchWarning(title, owned)) {
                const info = document.createElement('button');
                info.type = 'button';
                info.textContent = '?';
                info.title = tooltip;
                info.setAttribute('aria-label', 'View ' + label + ' edition details');
                info.style.cssText = 'all:initial;display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;box-sizing:border-box;border:1px solid currentColor;border-radius:50%;color:inherit;font:700 10px/1 Arial,sans-serif;cursor:pointer;';
                info.addEventListener('click', event => { event.stopPropagation(); toggleCardBadgeTooltip(info, tooltip); });
                group.appendChild(info);
            }
        }
        return group;
    }

    function renderStorePageOwnedIndicator(titleElement, title) {
        if (!titleElement || !title) return false;
        const existing = titleElement.querySelector(':scope > #steam-ownership-indicator');
        if (existing) {
            existing.querySelector(':scope > span')?._steamStoreDropdownCleanup?.();
            existing.remove();
        }
        const matches = getProductOwnershipMatches(title);
        const group = createProductStoreBadges(title, matches);
        const owned = group.children.length > 0;
        if (!owned) group.appendChild(createOwnershipStatusBadge());
        const container = document.createElement('span');
        container.id = 'steam-ownership-indicator';
        container.style.cssText = 'position:relative;display:inline-flex;align-items:center;gap:5px;margin-left:10px;padding:3px 6px;border:1px solid rgba(120,145,170,.55);border-radius:4px;background:rgba(70,90,115,.12);vertical-align:middle;font:12px/1.3 Arial,sans-serif;letter-spacing:normal;flex:none;z-index:100;';
        container.appendChild(createStorePageSyncDropdown());
        if (owned && getPageSettings().showOwnedLabel) {
            const label = document.createElement('span');
            label.textContent = 'Owned:';
            label.style.cssText = 'font:700 12px/1.3 Arial,sans-serif;color:inherit;letter-spacing:normal;white-space:nowrap;';
            container.appendChild(label);
        }
        container.appendChild(group);
        titleElement.style.display = 'inline-flex';
        titleElement.style.alignItems = 'center';
        titleElement.style.flexWrap = 'wrap';
        titleElement.appendChild(container);
        return true;
    }

    function getStoreProductTitleElement(platform) {
        const selectors = platform === 'gog'
            ? ['.productcard-basics__title', '.productcard-basics h1', 'main h1', 'h1']
            : ['h1[data-testid*="title"]', 'h1[class*="title"]', 'main h1', 'h1'];
        for (const selector of selectors) {
            const element = document.querySelector(selector);
            if (element && cleanCardText(element.textContent)) return element;
        }
        return null;
    }

    function getStoreProductTitle(element) {
        if (element) {
            const clone = element.cloneNode(true);
            clone.querySelectorAll('#steam-ownership-indicator, .steam-cross-store-inline-badges').forEach(node => node.remove());
            const heading = cleanCardText(clone.textContent);
            if (heading) return heading;
        }
        const metaTitle = document.querySelector('meta[property="og:title"]')?.content;
        if (metaTitle) return cleanCardText(metaTitle.replace(/\s*[|–-]\s*(GOG\.com|Epic Games Store).*$/i, ''));
        const slug = location.pathname.match(/\/(?:game|p)\/([^/]+)/i);
        if (!slug) return null;
        try {
            return cleanCardText(decodeURIComponent(slug[1]).replace(/[-_]/g, ' '));
        } catch (_) {
            return cleanCardText(slug[1].replace(/[-_]/g, ' '));
        }
    }

    function hasNativeEpicOwnership() {
        return [...document.querySelectorAll('button, [role="button"]')].some(element =>
            redemptionVisible(element) && !element.closest('#steam-ownership-indicator') &&
            (/^in library$/i.test(String(element.textContent || '').replace(/\s+/g, ' ').trim()) ||
             /^in library$/i.test(String(element.getAttribute('aria-label') || '').trim()))
        );
    }

    function scanStoreProductPage(platform) {
        const isProduct = platform === 'gog' ? isGogProductPage() : isEpicProductPage();
        if (!isProduct) {
            scanCrossStoreImageCards();
            return;
        }
        const titleElement = getStoreProductTitleElement(platform);
        const title = getStoreProductTitle(titleElement);
        if (titleElement && title) renderStorePageOwnedIndicator(titleElement, title);
    }

    function observeStoreProductPage(platform) {
        scanStoreProductPage(platform);
        if (!document.body) return;
        let timer = null;
        const observer = new MutationObserver(function (mutations) {
            const changed = mutations.some(mutation => [...mutation.addedNodes].some(node =>
                node.nodeType !== Node.ELEMENT_NODE ||
                !node.matches?.('#steam-ownership-indicator, .steam-cross-store-inline-badges')
            ));
            if (!changed) return;
            clearTimeout(timer);
            timer = setTimeout(() => scanStoreProductPage(platform), 250);
        });
        observer.observe(document.body, { childList: true, subtree: true });
        setTimeout(() => scanStoreProductPage(platform), 500);
        setTimeout(() => scanStoreProductPage(platform), 1500);
        setTimeout(() => scanStoreProductPage(platform), 3000);
    }

    function insertCardBadges(card, epicOwnedTitle, gogOwnedTitle, amazonOwnedTitle, pageTitle, matches) {
        if (!card) return;

        card
            .querySelectorAll(
                `.${EPIC_CARD_BADGE_CLASS}, .${GOG_CARD_BADGE_CLASS}, .${AMAZON_CARD_BADGE_CLASS}, .steam-platform-badges`
            )
            .forEach(function (badge) {
                badge.remove();
            });

        if (!epicOwnedTitle && !gogOwnedTitle && !amazonOwnedTitle) {
            return;
        }

        const titleSelectors = [
            '.search_name',
            '.tab_item_name',
            '.title',
            '.game_name',
            '.home_smallcap_title',
            '.home_smallcap2',
            '.salepreviewwidgets_Title',
            '.recommendation_name',
            '.recommendation_name_text',
            '.similar_grid_item_name'
        ];

        let titleElement = null;

        for (const selector of titleSelectors) {
            const element = card.querySelector(selector);
            if (element && element.textContent.trim()) {
                titleElement = element;
                break;
            }
        }

        if (titleElement) {
            titleElement.style.display = 'inline-flex';
            titleElement.style.alignItems = 'center';
            titleElement.style.flexWrap = 'wrap';

            if (epicOwnedTitle) {
                const badge = createCardBadge(
                    'epic',
                    'owned',
                    createOwnershipBadgeTooltip('epic', matches.epic, epicOwnedTitle, pageTitle),
                    getEditionMatchWarning(pageTitle, matches.epic)
                );
                if (badge) titleElement.appendChild(badge);
            }

            if (gogOwnedTitle) {
                const badge = createCardBadge(
                    'gog',
                    'owned',
                    createOwnershipBadgeTooltip('gog', matches.gog, gogOwnedTitle, pageTitle),
                    getEditionMatchWarning(pageTitle, matches.gog)
                );
                if (badge) titleElement.appendChild(badge);
            }

            if (amazonOwnedTitle) {
                const badge = createCardBadge(
                    'amazon',
                    'owned',
                    createOwnershipBadgeTooltip('amazon', matches.amazon, amazonOwnedTitle, pageTitle),
                    getEditionMatchWarning(pageTitle, matches.amazon)
                );
                if (badge) titleElement.appendChild(badge);
            }

            return;
        }

        const appLink = card.querySelector('a[href*="/app/"]');
        if (!appLink) return;

        const computed = window.getComputedStyle(card);
        if (computed.position === 'static') {
            card.style.position = 'relative';
        }

        const badges = document.createElement('div');
        badges.className = 'steam-platform-badges';
        badges.style.cssText = `
            position: absolute;
            top: 7px;
            right: 7px;
            z-index: 50;
            display: flex;
            gap: 4px;
            align-items: center;
        `;

        if (epicOwnedTitle) {
            const epicBadge = createCardBadge(
                'epic',
                'owned',
                createOwnershipBadgeTooltip('epic', matches.epic, epicOwnedTitle, pageTitle),
                getEditionMatchWarning(pageTitle, matches.epic)
            );
            if (epicBadge) {
                epicBadge.style.margin = '0';
                badges.appendChild(epicBadge);
            }
        }

        if (gogOwnedTitle) {
            const gogBadge = createCardBadge(
                'gog',
                'owned',
                createOwnershipBadgeTooltip('gog', matches.gog, gogOwnedTitle, pageTitle),
                getEditionMatchWarning(pageTitle, matches.gog)
            );
            if (gogBadge) {
                gogBadge.style.margin = '0';
                badges.appendChild(gogBadge);
            }
        }

        if (amazonOwnedTitle) {
            const amazonBadge = createCardBadge(
                'amazon',
                'owned',
                createOwnershipBadgeTooltip('amazon', matches.amazon, amazonOwnedTitle, pageTitle),
                getEditionMatchWarning(pageTitle, matches.amazon)
            );
            if (amazonBadge) {
                amazonBadge.style.margin = '0';
                badges.appendChild(amazonBadge);
            }
        }

        if (badges.children.length === 0) {
            return;
        }

        card.appendChild(badges);
    }

    function processSteamCard(card) {
        if (!card) return;
        if (isSteamPopup(card)) return;

        const title = getCardTitle(card);
        if (!title) return;

        const normalized = getComparisonTitle(title);
        if (!normalized) return;

        let epicMatches = [];
        if (isEpicCacheValid() || getEpicSupplementalLibrary().length) {
            epicMatches = findEpicOwnedMatches(normalized);
        }

        let gogMatches = [];
        if (isGogCacheValid()) {
            gogMatches = findGogOwnedMatches(normalized);
        }

        const amazonMatches = isAmazonCacheValid()
            ? findAmazonOwnedMatches(normalized)
            : [];

        if (epicMatches.length === 0 && gogMatches.length === 0 && amazonMatches.length === 0) {
            return;
        }

        const epicOwnedTitle = epicMatches.length > 0
            ? epicMatches.map(m => m.original + (m.edition ? ` [${m.edition}]` : '')).join(', ')
            : null;

        const gogOwnedTitle = gogMatches.length > 0
            ? gogMatches.map(m => m.original + (m.edition ? ` [${m.edition}]` : '')).join(', ')
            : null;

        const amazonOwnedTitle = amazonMatches.length > 0
            ? amazonMatches.map(m => m.original + (m.edition ? ` [${m.edition}]` : '')).join(', ')
            : null;

        insertCardBadges(card, epicOwnedTitle, gogOwnedTitle, amazonOwnedTitle, title, {
            epic: epicMatches,
            gog: gogMatches,
            amazon: amazonMatches
        });
    }

    function scanKnownSteamCards() {
        const cards = getKnownSteamCards();
        for (const card of cards) {
            processSteamCard(card);
        }
    }

    function scanSteamAppLinks() {
        const links = document.querySelectorAll('a[href*="/app/"]');
        const cards = new Set();

        links.forEach(function (link) {
            if (isSteamPopup(link)) return;
            if (link.closest('.apphub_AppName')) return;

            const card = getCardFromAppLink(link);
            if (card) {
                cards.add(card);
            }
        });

        cards.forEach(function (card) {
            processSteamCard(card);
        });
    }

    function scanSteamCards() {
        if (!isSteamPage()) return;
        scanKnownSteamCards();
        scanSteamAppLinks();
    }

    function observeSteamCards() {
        scanSteamCards();

        if (!document.body) return;

        let timer = null;

        function scheduleScan() {
            if (timer) {
                clearTimeout(timer);
            }

            timer = setTimeout(function () {
                timer = null;
                scanSteamCards();
            }, 200);
        }

        const observer = new MutationObserver(function (mutations) {
            for (const mutation of mutations) {
                if (
                    mutation.addedNodes &&
                    mutation.addedNodes.length
                ) {
                    scheduleScan();
                    return;
                }
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true
        });

        setTimeout(scanSteamCards, 300);
        setTimeout(scanSteamCards, 700);
        setTimeout(scanSteamCards, 1500);
        setTimeout(scanSteamCards, 3000);
        setTimeout(scanSteamCards, 5000);
        setTimeout(scanSteamCards, 8000);
        setTimeout(scanSteamCards, 12000);
    }

    function addGgDealsOwnershipBadges(titleElement, title, options = {}) {
        if (!titleElement || !title) return;

        if (options.withAnchor && titleElement.closest(`.${GG_DEALS_OWNERSHIP_ROW_CLASS}`)) {
            return;
        }

        const parent = titleElement.parentElement;
        if (!parent) return;

        parent.querySelectorAll(`:scope > .${GG_DEALS_BADGES_CLASS}`).forEach(function (badgeGroup) {
            badgeGroup.remove();
        });

        const comparisonTitle = getComparisonTitle(title);
        const epicMatches = findEpicOwnedMatches(comparisonTitle);
        const steamMatches = isSteamCacheValid()
            ? findSteamOwnedMatches(comparisonTitle)
            : [];
        const gogMatches = isGogCacheValid()
            ? findGogOwnedMatches(comparisonTitle)
            : [];
        const amazonMatches = isAmazonCacheValid()
            ? findAmazonOwnedMatches(comparisonTitle)
            : [];

        if (epicMatches.length === 0 && steamMatches.length === 0 && gogMatches.length === 0 && amazonMatches.length === 0) return;

        const badgeGroup = document.createElement('span');
        badgeGroup.className = GG_DEALS_BADGES_CLASS;
        badgeGroup.style.cssText = options.withAnchor
            ? 'display:inline-flex;align-items:center;gap:3px;margin-left:0;vertical-align:middle;'
            : 'display:inline-flex;align-items:center;gap:3px;margin-left:6px;vertical-align:middle;';

        if (steamMatches.length > 0) {
            badgeGroup.appendChild(createCardBadge(
                'steam',
                'owned',
                createOwnershipBadgeTooltip('steam', steamMatches, null, title),
                getEditionMatchWarning(title, steamMatches)
            ));
        }

        if (epicMatches.length > 0) {
            badgeGroup.appendChild(createCardBadge(
                'epic',
                'owned',
                createOwnershipBadgeTooltip('epic', epicMatches, null, title),
                getEditionMatchWarning(title, epicMatches)
            ));
        }

        if (gogMatches.length > 0) {
            badgeGroup.appendChild(createCardBadge(
                'gog',
                'owned',
                createOwnershipBadgeTooltip('gog', gogMatches, null, title),
                getEditionMatchWarning(title, gogMatches)
            ));
        }

        if (amazonMatches.length > 0) {
            badgeGroup.appendChild(createCardBadge(
                'amazon',
                'owned',
                createOwnershipBadgeTooltip('amazon', amazonMatches, null, title),
                getEditionMatchWarning(title, amazonMatches)
            ));
        }

        badgeGroup.querySelectorAll('span').forEach(function (badge) {
            badge.style.pointerEvents = 'auto';
            badge.style.cursor = 'help';
        });

        if (options.withAnchor) {
            const row = document.createElement('span');
            row.className = GG_DEALS_OWNERSHIP_ROW_CLASS;
            row.style.cssText = 'position:absolute;left:8px;bottom:8px;z-index:3;display:inline-flex;align-items:center;align-content:flex-start;flex-wrap:wrap;gap:6px;max-width:calc(100% - 16px);';
            titleElement.style.position = 'static';
            titleElement.style.left = 'auto';
            titleElement.style.bottom = 'auto';
            parent.insertBefore(row, titleElement);
            row.appendChild(titleElement);
            row.appendChild(badgeGroup);
        } else {
            titleElement.insertAdjacentElement('afterend', badgeGroup);
        }
    }

    function scanGgDealsPage() {
        if (!isGgDealsPage()) return;

        if (/^\/game\/[^/]+\/?$/.test(location.pathname)) {
            const header = document.querySelector('.game-header-box-single');
            const titleElement = header && header.querySelector('.game-info-image .game-link-widget');
            const title = header && header.getAttribute('data-game-title');
            if (titleElement && title) {
                addGgDealsOwnershipBadges(titleElement, title, { withAnchor: true });
            }
        }

        if (/^\/wishlist(?:\/[^/]*)?\/?$/.test(location.pathname)) {
            document.querySelectorAll('.wishlist-container a.game-info-title[href*="/game/"]').forEach(function (titleElement) {
                const card = titleElement.closest('[data-game-title], [data-container-game-id]');
                const title = (card && (card.getAttribute('data-game-title') || card.getAttribute('data-game-name'))) ||
                    titleElement.getAttribute('data-title-auto-hide') ||
                    titleElement.textContent.trim();
                if (!addCrossStoreBadgesOverImage(card, title)) {
                    addGgDealsOwnershipBadges(titleElement, title);
                }
            });
        }

        const processedCards = new Set();
        document.querySelectorAll('a[href*="/game/"]').forEach(function (gameLink) {
            if (gameLink.closest('.game-header-box-single, .wishlist-container')) return;
            if (isSearchSuggestionArea(gameLink)) return;
            const title = cleanCardText(gameLink.textContent) ||
                getCardTitleFromAttributes(gameLink) ||
                (() => {
                    const slug = new URL(gameLink.href, location.href).pathname.match(/\/game\/([^/]+)/i);
                    if (!slug) return null;
                    try {
                        return cleanCardText(decodeURIComponent(slug[1]).replace(/[-_]/g, ' '));
                    } catch (_) {
                        return cleanCardText(slug[1].replace(/[-_]/g, ' '));
                    }
                })();
            if (!title || title.length > 150) return;

            const cardSelector = [
                '[data-game-title]', '[data-game-name]', '[data-container-game-id]',
                '.game-list-item', '.game-item', '.game-card', '.game-info',
                '.game-row', '.game-entry', '.search-result', '.search-result-item'
            ].join(', ');
            let card = gameLink.closest(cardSelector);
            if (!card) {
                let ancestor = gameLink.parentElement;
                for (let depth = 0; ancestor && depth < 9; depth++, ancestor = ancestor.parentElement) {
                    if (ancestor.querySelectorAll('a[href*="/game/"]').length === 1 && ancestor.querySelector('img')) {
                        card = ancestor;
                        break;
                    }
                }
            }
            if (!card || processedCards.has(card)) return;
            processedCards.add(card);

            const dataTitle = card.getAttribute('data-game-title') || card.getAttribute('data-game-name') || title;
            if (!addCrossStoreBadgesOverImage(card, dataTitle)) {
                addCrossStoreBadgesBesideTitle(gameLink, dataTitle);
            }
        });

    }

    function observeGgDealsPage() {
        scanGgDealsPage();
        if (!document.body) return;

        let timer = null;
        const observer = new MutationObserver(function (mutations) {
            const hasPageContentChange = mutations.some(function (mutation) {
                return Array.from(mutation.addedNodes || []).some(function (node) {
                    return node.nodeType !== Node.ELEMENT_NODE ||
                        (!node.classList.contains(GG_DEALS_BADGES_CLASS) &&
                            !node.classList.contains(GG_DEALS_OWNERSHIP_ROW_CLASS) &&
                            !node.classList.contains('steam-cross-store-image-badges') &&
                            !node.classList.contains('steam-cross-store-inline-badges'));
                });
            });
            if (!hasPageContentChange) return;

            clearTimeout(timer);
            timer = setTimeout(function () {
                scanGgDealsPage();
            }, 200);
        });

        observer.observe(document.body, { childList: true, subtree: true });
        setTimeout(scanGgDealsPage, 500);
        setTimeout(scanGgDealsPage, 1500);
        setTimeout(scanGgDealsPage, 3000);
    }

    function formatExactSyncDate(timestamp) {
        if (!timestamp || timestamp <= 0) return 'Never';
        const d = new Date(timestamp);
        const pad = (n) => String(n).padStart(2, '0');
        const day = pad(d.getDate());
        const month = pad(d.getMonth() + 1);
        const year = d.getFullYear();
        const hours = pad(d.getHours());
        const minutes = pad(d.getMinutes());
        const seconds = pad(d.getSeconds());
        return `${day}/${month}/${year}, ${hours}:${minutes}:${seconds}`;
    }

    function createEpicSyncUI() {
        if (isEpicRedemptionsPage()) {
            mountEpicRedemptionSync('ownership-epic-redemptions-panel', 'Epic ownership checker', saveEpicSupplementalTitles);
            return;
        }
        document.getElementById('ownership-epic-redemptions-panel')?.remove();
        if (document.getElementById('steam-epic-sync-wrapper')) {
            return;
        }

        function findPurchasesHeader() {
            const candidates = document.querySelectorAll(
                'h1, h2, h3, [class*="heading"], [class*="Heading"], [class*="title"], [class*="Title"]'
            );
            for (const el of candidates) {
                if (/^purchases/i.test(el.textContent.trim())) {
                    return el;
                }
            }
            return document.querySelector('h1') || document.querySelector('[data-component="Heading"]');
        }

        const headerEl = findPurchasesHeader();
        const targetParent = headerEl ? headerEl.parentElement : document.body;
        if (!targetParent && !document.body) return;

        const wrapper = document.createElement('span');
        wrapper.id = 'steam-epic-sync-wrapper';

        if (headerEl) {
            headerEl.style.display = 'inline-flex';
            headerEl.style.alignItems = 'center';
            headerEl.style.flexWrap = 'wrap';
            wrapper.style.cssText = `
                position: relative;
                display: inline-flex;
                align-items: center;
                margin-left: 12px;
                vertical-align: middle;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
                z-index: 99999;
            `;
        } else {
            wrapper.style.cssText = `
                position: fixed;
                right: 20px;
                bottom: 20px;
                display: inline-flex;
                align-items: center;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
                z-index: 999999;
            `;
        }

        // Trigger Button: "Sync to Steam"
        const triggerBtn = document.createElement('button');
        triggerBtn.id = 'steam-epic-sync-trigger';
        triggerBtn.type = 'button';
        triggerBtn.textContent = 'Sync ownership library';
        triggerBtn.style.cssText = `
            background: #0b76e0;
            color: #ffffff;
            border: 1px solid rgba(0,0,0,0.25);
            border-radius: 4px;
            padding: 0 14px;
            height: 32px;
            box-sizing: border-box;
            font-size: 13px;
            font-weight: 700;
            cursor: pointer;
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
            text-shadow: 0 1px 2px rgba(0,0,0,0.3);
            transition: background 0.15s ease, transform 0.1s ease;
            user-select: none;
            white-space: nowrap;
            line-height: 1;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            vertical-align: middle;
        `;

        triggerBtn.addEventListener('mouseenter', function () {
            triggerBtn.style.background = '#0961b8';
        });
        triggerBtn.addEventListener('mouseleave', function () {
            triggerBtn.style.background = '#0b76e0';
        });

        // Compressed Popup Box
        const popup = document.createElement('div');
        popup.id = 'steam-epic-sync-panel';
        popup.style.cssText = `
            position: absolute;
            top: calc(100% + 6px);
            left: 0;
            background: #111822;
            color: #ffffff;
            padding: 12px 14px 10px 14px;
            border-radius: 6px;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.75);
            border: 1px solid #283545;
            font-size: 12px;
            min-width: 270px;
            max-width: 320px;
            display: none;
            box-sizing: border-box;
            z-index: 100000;
            line-height: 1.4;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
        `;

        const title = document.createElement('div');
        title.textContent = 'Steam Epic Ownership';
        title.style.cssText = `
            font-size: 14px;
            font-weight: 700;
            color: #ffffff;
            margin-bottom: 2px;
        `;

        const status = document.createElement('div');
        status.style.cssText = `
            color: #c0c6d0;
            font-size: 12px;
            margin-bottom: 10px;
        `;

        const btnRow = document.createElement('div');
        btnRow.style.cssText = `
            display: flex;
            gap: 8px;
            margin-bottom: 10px;
        `;

        const quickBtn = document.createElement('button');
        quickBtn.type = 'button';
        quickBtn.textContent = 'Quick Sync';
        quickBtn.title = 'Syncs only new games since your last sync (Fast)';
        quickBtn.style.cssText = `
            flex: 1;
            background: #0b76e0;
            color: #ffffff;
            border: 0;
            border-radius: 4px;
            padding: 7px 12px;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
            text-align: center;
            transition: background 0.15s ease;
        `;
        quickBtn.addEventListener('mouseenter', function () {
            quickBtn.style.background = '#0961b8';
        });
        quickBtn.addEventListener('mouseleave', function () {
            quickBtn.style.background = '#0b76e0';
        });

        const fullBtn = document.createElement('button');
        fullBtn.type = 'button';
        fullBtn.textContent = 'Full Sync';
        fullBtn.title = 'Performs a full scan of all purchases';
        fullBtn.style.cssText = `
            flex: 1;
            background: #0b76e0;
            color: #ffffff;
            border: 0;
            border-radius: 4px;
            padding: 7px 12px;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
            text-align: center;
            transition: background 0.15s ease;
        `;
        fullBtn.addEventListener('mouseenter', function () {
            fullBtn.style.background = '#0961b8';
        });
        fullBtn.addEventListener('mouseleave', function () {
            fullBtn.style.background = '#0b76e0';
        });

        const ownedInfo = document.createElement('div');
        ownedInfo.style.cssText = `
            color: #5bb35f;
            font-weight: 700;
            font-size: 12px;
            margin-bottom: 3px;
        `;

        const lastPurchaseInfo = document.createElement('div');
        lastPurchaseInfo.style.cssText = `
            color: #e69138;
            font-size: 11px;
            margin-bottom: 3px;
            word-break: break-word;
            display: none;
        `;

        const lastSyncInfo = document.createElement('div');
        lastSyncInfo.style.cssText = `
            color: #94a3b8;
            font-size: 11px;
            margin-bottom: 2px;
        `;

        const footerRow = document.createElement('div');
        footerRow.style.cssText = `
            display: flex;
            justify-content: flex-end;
            margin-top: 4px;
        `;

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.textContent = '✕';
        closeBtn.title = 'Close';
        closeBtn.style.cssText = `
            background: #252e3b;
            border: 1px solid #3b4758;
            color: #cbd5e1;
            border-radius: 4px;
            width: 22px;
            height: 22px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 11px;
            cursor: pointer;
            transition: background 0.15s ease, color 0.15s ease;
        `;
        closeBtn.addEventListener('mouseenter', function () {
            closeBtn.style.background = '#323e50';
            closeBtn.style.color = '#ffffff';
        });
        closeBtn.addEventListener('mouseleave', function () {
            closeBtn.style.background = '#252e3b';
            closeBtn.style.color = '#cbd5e1';
        });
        closeBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            popup.style.display = 'none';
        });

        function updateDisplay() {
            const syncTime = getEpicSyncTime();
            const library = getEpicLibrary();
            status.textContent = library.length > 0 ? 'Epic library is loaded.' : 'No library synced yet.';
            ownedInfo.textContent = `Owned titles: ${library.length}`;

            if (library.length > 0 && library[0] && library[0].original) {
                lastPurchaseInfo.textContent = getStoredPurchaseText('epic');
                lastPurchaseInfo.style.display = 'block';
            } else {
                lastPurchaseInfo.style.display = 'none';
            }

            lastSyncInfo.textContent = `Last sync: ${formatExactSyncDate(syncTime)}`;
        }

        function runSync(isFull) {
            quickBtn.disabled = true;
            fullBtn.disabled = true;
            quickBtn.style.opacity = '0.6';
            fullBtn.style.opacity = '0.6';

            status.textContent = `Syncing Epic library (${isFull ? 'Full Mode' : 'Quick Mode'})...`;

            syncEpicLibrary(
                {
                    isFullSync: isFull,
                    onProgress: function (msg) {
                        status.textContent = msg;
                    },
                    onSuccess: function (library, newCount, isSmart) {
                        if (isSmart) {
                            status.textContent = `Quick sync complete! Added ${newCount} new games.`;
                        } else {
                            status.textContent = `Full sync complete! Total: ${library.length} games.`;
                        }
                        ownedInfo.textContent = `Owned titles: ${library.length}`;
                        if (library.length > 0 && library[0] && library[0].original) {
                            lastPurchaseInfo.textContent = getStoredPurchaseText('epic');
                            lastPurchaseInfo.style.display = 'block';
                        }
                        lastSyncInfo.textContent = `Last sync: ${formatExactSyncDate(Date.now())}`;

                        quickBtn.disabled = false;
                        fullBtn.disabled = false;
                        quickBtn.style.opacity = '1';
                        fullBtn.style.opacity = '1';
                    },
                    onError: function (err) {
                        status.textContent = `Sync failed: ${err}`;
                        quickBtn.disabled = false;
                        fullBtn.disabled = false;
                        quickBtn.style.opacity = '1';
                        fullBtn.style.opacity = '1';
                    }
                }
            );
        }

        quickBtn.addEventListener('click', function () {
            runSync(false);
        });

        fullBtn.addEventListener('click', function () {
            runSync(true);
        });

        triggerBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            const isHidden = popup.style.display === 'none' || !popup.style.display;
            popup.style.display = isHidden ? 'block' : 'none';
            if (isHidden) {
                updateDisplay();
            }
        });

        document.addEventListener('click', function (e) {
            if (!wrapper.contains(e.target)) {
                popup.style.display = 'none';
            }
        });

        updateDisplay();

        btnRow.appendChild(quickBtn);
        btnRow.appendChild(fullBtn);

        footerRow.appendChild(closeBtn);

        popup.appendChild(title);
        popup.appendChild(status);
        popup.appendChild(btnRow);
        popup.appendChild(ownedInfo);
        popup.appendChild(lastPurchaseInfo);
        popup.appendChild(lastSyncInfo);
        const redemptionLink = document.createElement('a');
        redemptionLink.href = EPIC_REDEMPTIONS_URL;
        redemptionLink.textContent = 'Sync code redemptions separately';
        redemptionLink.style.cssText = 'display:block;margin:8px 0;color:#9bd8ff;font:12px/1.4 Arial,sans-serif;text-decoration:underline;';
        popup.appendChild(redemptionLink);
        popup.appendChild(footerRow);

        wrapper.appendChild(triggerBtn);
        wrapper.appendChild(popup);

        if (headerEl) {
            headerEl.appendChild(wrapper);
        } else {
            document.body.appendChild(wrapper);
        }
    }

    function createGogSyncUI() {
        if (document.getElementById('steam-gog-sync-wrapper')) {
            return;
        }

        function findCollectionHeader() {
            const candidates = document.querySelectorAll(
                '.account__header, .account-header, .collection-header, .header__dropdown, [class*="collection"], [class*="Collection"], h1, h2'
            );
            for (const el of candidates) {
                if (/my collection/i.test(el.textContent.trim())) {
                    return el;
                }
            }
            const all = document.querySelectorAll('*');
            for (const el of all) {
                if (el.children.length === 0 && /my collection/i.test(el.textContent.trim())) {
                    return el.parentElement || el;
                }
            }
            return document.querySelector('.account-nav') || document.querySelector('.account__header') || document.querySelector('h1');
        }

        const headerEl = findCollectionHeader();
        if (!headerEl && !document.body) return;

        const wrapper = document.createElement('span');
        wrapper.id = 'steam-gog-sync-wrapper';

        if (headerEl) {
            headerEl.style.display = 'inline-flex';
            headerEl.style.alignItems = 'center';
            headerEl.style.flexWrap = 'wrap';
            wrapper.style.cssText = `
                position: relative;
                display: inline-flex;
                align-items: center;
                margin-left: 12px;
                vertical-align: middle;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
                z-index: 99999;
            `;
        } else {
            wrapper.style.cssText = `
                position: fixed;
                right: 20px;
                bottom: 20px;
                display: inline-flex;
                align-items: center;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
                z-index: 999999;
            `;
        }

        // Trigger Button: "Sync to Steam"
        const triggerBtn = document.createElement('button');
        triggerBtn.id = 'steam-gog-sync-trigger';
        triggerBtn.type = 'button';
        triggerBtn.textContent = 'Sync ownership library';
        triggerBtn.style.cssText = `
            background: #7a35d9;
            color: #ffffff;
            border: 1px solid rgba(0,0,0,0.25);
            border-radius: 4px;
            padding: 0 14px;
            height: 32px;
            box-sizing: border-box;
            font-size: 13px;
            font-weight: 700;
            cursor: pointer;
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
            text-shadow: 0 1px 2px rgba(0,0,0,0.3);
            transition: background 0.15s ease, transform 0.1s ease;
            user-select: none;
            white-space: nowrap;
            line-height: 1;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            vertical-align: middle;
        `;

        triggerBtn.addEventListener('mouseenter', function () {
            triggerBtn.style.background = '#6928c7';
        });
        triggerBtn.addEventListener('mouseleave', function () {
            triggerBtn.style.background = '#7a35d9';
        });

        // Compressed Popup Box
        const popup = document.createElement('div');
        popup.id = 'steam-gog-sync-panel';
        popup.style.cssText = `
            position: absolute;
            top: calc(100% + 6px);
            left: 0;
            background: #111822;
            color: #ffffff;
            padding: 12px 14px 10px 14px;
            border-radius: 6px;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.75);
            border: 1px solid #3d2f52;
            font-size: 12px;
            min-width: 270px;
            max-width: 320px;
            display: none;
            box-sizing: border-box;
            z-index: 100000;
            line-height: 1.4;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
        `;

        const title = document.createElement('div');
        title.textContent = 'Steam GOG Ownership';
        title.style.cssText = `
            font-size: 14px;
            font-weight: 700;
            color: #ffffff;
            margin-bottom: 2px;
        `;

        const status = document.createElement('div');
        status.style.cssText = `
            color: #c0c6d0;
            font-size: 12px;
            margin-bottom: 10px;
        `;

        const btnRow = document.createElement('div');
        btnRow.style.cssText = `
            display: flex;
            gap: 8px;
            margin-bottom: 10px;
        `;

        const quickBtn = document.createElement('button');
        quickBtn.type = 'button';
        quickBtn.textContent = 'Quick Sync';
        quickBtn.title = 'Syncs only new games since your last sync (Fast)';
        quickBtn.style.cssText = `
            flex: 1;
            background: #7a35d9;
            color: #ffffff;
            border: 0;
            border-radius: 4px;
            padding: 7px 12px;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
            text-align: center;
            transition: background 0.15s ease;
        `;
        quickBtn.addEventListener('mouseenter', function () {
            quickBtn.style.background = '#6928c7';
        });
        quickBtn.addEventListener('mouseleave', function () {
            quickBtn.style.background = '#7a35d9';
        });

        const fullBtn = document.createElement('button');
        fullBtn.type = 'button';
        fullBtn.textContent = 'Full Sync';
        fullBtn.title = 'Performs a full scan of all library pages';
        fullBtn.style.cssText = `
            flex: 1;
            background: #7a35d9;
            color: #ffffff;
            border: 0;
            border-radius: 4px;
            padding: 7px 12px;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
            text-align: center;
            transition: background 0.15s ease;
        `;
        fullBtn.addEventListener('mouseenter', function () {
            fullBtn.style.background = '#6928c7';
        });
        fullBtn.addEventListener('mouseleave', function () {
            fullBtn.style.background = '#7a35d9';
        });

        const ownedInfo = document.createElement('div');
        ownedInfo.style.cssText = `
            color: #5bb35f;
            font-weight: 700;
            font-size: 12px;
            margin-bottom: 3px;
        `;

        const lastPurchaseInfo = document.createElement('div');
        lastPurchaseInfo.style.cssText = `
            color: #e69138;
            font-size: 11px;
            margin-bottom: 3px;
            word-break: break-word;
            display: none;
        `;

        const lastSyncInfo = document.createElement('div');
        lastSyncInfo.style.cssText = `
            color: #94a3b8;
            font-size: 11px;
            margin-bottom: 2px;
        `;

        const footerRow = document.createElement('div');
        footerRow.style.cssText = `
            display: flex;
            justify-content: flex-end;
            margin-top: 4px;
        `;

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.textContent = '✕';
        closeBtn.title = 'Close';
        closeBtn.style.cssText = `
            background: #252e3b;
            border: 1px solid #3b4758;
            color: #cbd5e1;
            border-radius: 4px;
            width: 22px;
            height: 22px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 11px;
            cursor: pointer;
            transition: background 0.15s ease, color 0.15s ease;
        `;
        closeBtn.addEventListener('mouseenter', function () {
            closeBtn.style.background = '#323e50';
            closeBtn.style.color = '#ffffff';
        });
        closeBtn.addEventListener('mouseleave', function () {
            closeBtn.style.background = '#252e3b';
            closeBtn.style.color = '#cbd5e1';
        });
        closeBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            popup.style.display = 'none';
        });

        function updateDisplay() {
            const syncTime = getGogSyncTime();
            const library = getGogLibrary();
            status.textContent = library.length > 0 ? 'GOG library is loaded.' : 'No library synced yet.';
            ownedInfo.textContent = `Owned titles: ${library.length}`;

            if (library.length > 0 && library[0] && library[0].original) {
                lastPurchaseInfo.textContent = getStoredPurchaseText('gog');
                lastPurchaseInfo.style.display = 'block';
            } else {
                lastPurchaseInfo.style.display = 'none';
            }

            lastSyncInfo.textContent = `Last sync: ${formatExactSyncDate(syncTime)}`;
        }

        async function runSync(isFull) {
            quickBtn.disabled = true;
            fullBtn.disabled = true;
            quickBtn.style.opacity = '0.6';
            fullBtn.style.opacity = '0.6';

            status.textContent = `Syncing GOG library (${isFull ? 'Full Mode' : 'Quick Mode'})...`;

            try {
                const res = await syncGogLibrary({
                    isFullSync: isFull,
                    onProgress: function (msg) {
                        status.textContent = msg;
                    }
                });

                if (res.isSmart) {
                    status.textContent = `Quick sync complete! Added ${res.newCount} new games.`;
                } else {
                    status.textContent = `Full sync complete! Total: ${res.library.length} games.`;
                }
                ownedInfo.textContent = `Owned titles: ${res.library.length}`;
                if (res.library.length > 0 && res.library[0] && res.library[0].original) {
                    lastPurchaseInfo.textContent = getStoredPurchaseText('gog');
                    lastPurchaseInfo.style.display = 'block';
                }
                lastSyncInfo.textContent = `Last sync: ${formatExactSyncDate(Date.now())}`;
            } catch (err) {
                status.textContent = `Sync failed: ${err.message || err}`;
            } finally {
                quickBtn.disabled = false;
                fullBtn.disabled = false;
                quickBtn.style.opacity = '1';
                fullBtn.style.opacity = '1';
            }
        }

        quickBtn.addEventListener('click', function () {
            runSync(false);
        });

        fullBtn.addEventListener('click', function () {
            runSync(true);
        });

        triggerBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            const isHidden = popup.style.display === 'none' || !popup.style.display;
            popup.style.display = isHidden ? 'block' : 'none';
            if (isHidden) {
                updateDisplay();
            }
        });

        document.addEventListener('click', function (e) {
            if (!wrapper.contains(e.target)) {
                popup.style.display = 'none';
            }
        });

        updateDisplay();

        btnRow.appendChild(quickBtn);
        btnRow.appendChild(fullBtn);

        footerRow.appendChild(closeBtn);

        popup.appendChild(title);
        popup.appendChild(status);
        popup.appendChild(btnRow);
        popup.appendChild(ownedInfo);
        popup.appendChild(lastPurchaseInfo);
        popup.appendChild(lastSyncInfo);
        popup.appendChild(footerRow);

        wrapper.appendChild(triggerBtn);
        wrapper.appendChild(popup);

        if (headerEl) {
            headerEl.appendChild(wrapper);
        } else {
            document.body.appendChild(wrapper);
        }
    }

    function injectSteamGiftsCSS() {
        if (document.getElementById('steamgifts-ownership-css')) return;
        const style = document.createElement('style');
        style.id = 'steamgifts-ownership-css';
        style.textContent = `
            #steamgifts-ownership-launcher { position: fixed; left: 10px; bottom: 55px; z-index: 999999; height: 34px; padding: 0 10px; border: 1px solid rgba(255,255,255,.16); border-radius: 6px; background: rgba(18,21,24,.97); color: #fff; box-shadow: 0 3px 12px rgba(0,0,0,.55); font: 800 10px Arial, Helvetica, sans-serif; cursor: pointer; }
            #steamgifts-ownership-launcher.sg-launcher-hidden { display: none; }
            .sg-launcher-epic { color: #4da9ed; }
            .sg-launcher-separator { margin: 0 3px; color: #777; }
            .sg-launcher-gog { color: #9a73e8; }
            #steamgifts-ownership-panel { position: fixed; left: 8px; bottom: 55px; width: 300px; max-width: calc(100vw - 16px); max-height: calc(100vh - 65px); overflow-y: auto; z-index: 999999; box-sizing: border-box; padding: 14px; background: rgba(18,21,24,.98); color: #e8e8e8; border: 1px solid rgba(255,255,255,.12); border-radius: 7px; box-shadow: 0 6px 25px rgba(0,0,0,.55); font: 12px Arial, Helvetica, sans-serif; }
            #steamgifts-ownership-panel.sg-panel-hidden { display: none; }
            .sg-panel-header { display: flex; align-items: center; justify-content: space-between; font-size: 15px; font-weight: 700; }
            #sg-panel-close { width: 24px; height: 24px; padding: 0; border: 0; background: transparent; color: #aaa; font-size: 21px; cursor: pointer; }
            .sg-divider { height: 1px; margin: 10px 0; background: rgba(255,255,255,.10); }
            .sg-store-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; font-size: 13px; font-weight: 700; }
            .sg-badge { padding: 4px 7px; border-radius: 4px; color: #fff; font-size: 9px; font-weight: 800; }
            .sg-badge.epic { background: #1685dc; }
            .sg-badge.gog { background: #7045d6; }
            .sg-status { margin-bottom: 3px; font-weight: 600; font-size: 11px; }
            .sg-status.loaded { color: #62d84e; }
            .sg-status.old { color: #ffb454; }
            .sg-status.none { color: #aaa; }
            .sg-count { color: #8bdc68; font-size: 12px; font-weight: 600; }
            .sg-purchase-info { margin-top: 3px; color: #e1b46a; font-size: 10px; line-height: 1.3; overflow-wrap: anywhere; }
            .sg-time { min-height: 14px; margin: 2px 0 6px; color: #858d95; font-size: 9px; }
            .sg-link-button { display: block; width: 100%; min-height: 32px; padding: 6px 10px; margin-top: 6px; box-sizing: border-box; border: 1px solid rgba(255,255,255,.10); border-radius: 4px; color: #fff; font-size: 11px; font-weight: 600; text-align: center; text-decoration: none !important; cursor: pointer; }
            .sg-link-button.epic { background: #147fd2; }
            .sg-link-button.gog { background: #7045d6; }
            .sg-link-button.refresh { background: #343a40; }
            .sg-link-button:hover { filter: brightness(1.12); }
            .sg-ownership-markers { position: absolute; left: 5px; bottom: 5px; z-index: 999; display: flex; flex-direction: column; align-items: flex-start; gap: 3px; pointer-events: none; }
            .sg-ownership-marker { display: inline-flex; align-items: center; justify-content: center; min-width: 42px; height: 21px; padding: 0 6px; box-sizing: border-box; border-radius: 4px; color: #fff; font: 800 10px Arial, Helvetica, sans-serif; text-shadow: 0 1px 2px rgba(0,0,0,.8); box-shadow: 0 1px 4px rgba(0,0,0,.6); pointer-events: auto; cursor: default; }
            .sg-ownership-marker.epic { background: rgba(22,133,220,.95); }
            .sg-ownership-marker.gog { background: rgba(112,69,214,.95); }
        `;
        document.head.appendChild(style);
    }

    function createSteamGiftsPanel() {
        if (document.getElementById('steamgifts-ownership-panel')) return;
        const launcher = document.createElement('button');
        launcher.id = 'steamgifts-ownership-launcher';
        launcher.type = 'button';
        launcher.textContent = 'Game Ownership';
        document.body.appendChild(launcher);
        const panel = document.createElement('div');
        panel.id = 'steamgifts-ownership-panel';
        panel.classList.add('sg-panel-hidden');
        panel.innerHTML = '<div class="sg-panel-header"><span>Game Ownership</span><button id="sg-panel-close" type="button" aria-label="Close">×</button></div><div class="sg-divider"></div>';
        panel.appendChild(createOwnershipSyncMenu(true));
        const controls = document.createElement('div');
        controls.innerHTML = '<div class="sg-divider"></div><button id="sg-refresh-markers" type="button" class="sg-link-button refresh">Refresh Markers</button><button id="sg-page-settings" type="button" class="sg-link-button refresh">Page Settings</button>';
        panel.appendChild(controls);
        document.body.appendChild(panel);
        function openPanel() {
            panel.classList.remove('sg-panel-hidden');
            launcher.classList.add('sg-launcher-hidden');
            updateSteamGiftsPanel();
        }
        launcher.addEventListener('click', openPanel);
        panel.querySelector('#sg-page-settings').addEventListener('click', openPageSettings);
        panel.querySelector('#sg-panel-close').addEventListener('click', () => {
            panel.classList.add('sg-panel-hidden');
            launcher.classList.remove('sg-launcher-hidden');
        });
        panel.querySelector('#sg-refresh-markers').addEventListener('click', () => {
            scanGiveaways();
            updateSteamGiftsPanel();
        });
        updateSteamGiftsPanel();
    }

    function updateSteamGiftsPanel() {
        document.querySelector('#steamgifts-ownership-panel .ownership-shared-sync-menu')?._ownershipRefresh?.();
    }

    function getGiveaways() {
        const giveaways = [];
        const seen = new Set();
        document.querySelectorAll('a[href*="/giveaway/"]').forEach(link => {
            const giveaway = link.closest('.giveaway__row-inner-wrap') || link.closest('.giveaway__row-outer-wrap') || link.closest('.giveaway__row') || link.closest('.featured__inner-wrap');
            if (!giveaway || seen.has(giveaway)) return;
            seen.add(giveaway);
            giveaways.push(giveaway);
        });
        const featured = document.querySelector('.featured__inner-wrap');
        if (featured && !seen.has(featured)) {
            seen.add(featured);
            giveaways.push(featured);
        }
        return giveaways;
    }

    function getGiveawayTitle(giveaway) {
        const element = giveaway.querySelector('.giveaway__heading__name') || giveaway.querySelector('.giveaway__heading a') || giveaway.querySelector('.featured__heading__medium') || giveaway.querySelector('.featured__heading a');
        return element ? element.textContent.replace(/\s+/g, ' ').trim() : '';
    }

    function getGiveawayImage(giveaway) {
        const imageContainer = giveaway.querySelector('.giveaway__column--image') || giveaway.querySelector('.giveaway__column__image') || giveaway.querySelector('.giveaway_image') || giveaway.querySelector('.giveaway_image_thumbnail') || giveaway.querySelector('.global__image-outer-wrap--game-medium') || giveaway.querySelector('.global__image-outer-wrap--game-large');
        if (!imageContainer) return null;
        const image = imageContainer.querySelector('img');
        return { image: image || imageContainer, container: imageContainer };
    }

    function addMarkers(giveaway, imageData, epicMatches, gogMatches) {
        const existing = giveaway.querySelector('.sg-ownership-markers');

        const epicList = Array.isArray(epicMatches) ? epicMatches : (epicMatches ? [{ original: epicMatches }] : []);
        const gogList = Array.isArray(gogMatches) ? gogMatches : (gogMatches ? [{ original: gogMatches }] : []);

        if (epicList.length === 0 && gogList.length === 0) { existing?.remove(); return; }
        if (!imageData || !imageData.container) return;
        const container = imageData.container;
        const signature = JSON.stringify([epicList,gogList]);
        if (existing?.parentElement === container && existing.dataset.signature === signature) return;
        existing?.remove();
        if (getComputedStyle(container).position === 'static') container.style.position = 'relative';

        const markers = document.createElement('div');
        markers.className = 'sg-ownership-markers';
        markers.dataset.signature = signature;

        if (epicList.length > 0) {
            const marker = document.createElement('span');
            marker.className = 'sg-ownership-marker epic';
            marker.textContent = 'EPIC';
            const epicDesc = epicList.map(m => m.original + (m.edition ? ` [${m.edition}]` : '')).join(', ');
            marker.title = `Owned on Epic: ${epicDesc}`;
            markers.appendChild(marker);
        }
        if (gogList.length > 0) {
            const marker = document.createElement('span');
            marker.className = 'sg-ownership-marker gog';
            marker.textContent = 'GOG';
            const gogDesc = gogList.map(m => m.original + (m.edition ? ` [${m.edition}]` : '')).join(', ');
            marker.title = `Owned on GOG: ${gogDesc}`;
            markers.appendChild(marker);
        }
        container.appendChild(markers);
    }

    function scanGiveaways() {
        if (!isSteamGiftsPage()) return;
        const epicLibrary = getEpicLibrary();
        const gogLibrary = getGogLibrary();
        // Existing libraries remain usable when their sync timestamp expires.
        for (const giveaway of getGiveaways()) {
            const title = getGiveawayTitle(giveaway);
            if (!title) { giveaway.querySelector('.sg-ownership-markers')?.remove(); continue; }
            const imageData = getGiveawayImage(giveaway);
            if (!imageData) { giveaway.querySelector('.sg-ownership-markers')?.remove(); continue; }
            const normalized = getComparisonTitle(title);
            const epicMatches = findLibraryMatches(epicLibrary, normalized);
            const gogMatches = findLibraryMatches(gogLibrary, normalized);
            addMarkers(giveaway, imageData, epicMatches, gogMatches);
        }
    }

    function observeSteamGifts() {
        let timer = null;
        const scheduleScan = () => {
            if (timer) clearTimeout(timer);
            timer = setTimeout(() => {
                timer = null;
                scanGiveaways();
                updateSteamGiftsPanel();
            }, 300);
        };
        scanGiveaways();
        if (!document.body) return;
        const observer = new MutationObserver(mutations => {
            for (const mutation of mutations) {
                if ([...mutation.addedNodes].some(node => node.nodeType === 1 && !node.closest?.('#steamgifts-ownership-panel, #steamgifts-ownership-launcher, .sg-ownership-markers, #ownership-page-settings'))) {
                    scheduleScan();
                    break;
                }
            }
        });
        observer.observe(document.body, { childList: true, subtree: true });
        setTimeout(scanGiveaways, 1000);
        setTimeout(scanGiveaways, 2500);
    }

    function startSteamGifts() {
        injectSteamGiftsCSS();
        createSteamGiftsPanel();
        observeSteamGifts();
        window.addEventListener('focus', () => {
            setTimeout(() => {
                scanGiveaways();
                updateSteamGiftsPanel();
            }, 300);
        });
    }


    if (typeof GM_registerMenuCommand === 'function') {
        GM_registerMenuCommand('Ownership checker — page settings', openPageSettings);
    }

    const enabledPage = currentPageSetting();
    if (!enabledPage || !getPageSettings()[enabledPage]) return;

    document.addEventListener('click', function (event) {
        if (!activeCardBadgeTooltip) return;
        if (!activeCardBadgeTooltip.badge.contains(event.target) &&
            !activeCardBadgeTooltip.element.contains(event.target)) {
            closeCardBadgeTooltip();
        }
    });

    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') closeCardBadgeTooltip();
    });

    registerAmazonRegionMenuCommand();
    registerSteamSyncMenuCommands();

    console.log(
        '[Steam → Epic + GOG] Script loaded:',
        location.href
    );

    if (isSteamGiftsPage()) {
        if (document.body) startSteamGifts();
        else window.addEventListener('DOMContentLoaded', startSteamGifts, { once: true });
    } else if (isEpicPage() && isEpicAccountPage()) {
        const initEpic = function () {
            createEpicSyncUI();
            const observer = new MutationObserver(function () {
                if (isEpicRedemptionsPage() || !document.getElementById('steam-epic-sync-wrapper') || document.getElementById('ownership-epic-redemptions-panel')) {
                    createEpicSyncUI();
                }
            });
            if (document.body) {
                observer.observe(document.body, { childList: true, subtree: true });
            }
        };

        if (document.body) {
            initEpic();
        } else {
            window.addEventListener('DOMContentLoaded', initEpic, { once: true });
        }

    } else if (isEpicPage()) {
        const initEpicStore = () => observeStoreProductPage('epic');
        if (document.body) initEpicStore();
        else window.addEventListener('DOMContentLoaded', initEpicStore, { once: true });

    } else if (isGogAccountPage()) {
        const initGog = function () {
            createGogSyncUI();
            const observer = new MutationObserver(function () {
                if (!document.getElementById('steam-gog-sync-wrapper')) {
                    createGogSyncUI();
                }
            });
            if (document.body) {
                observer.observe(document.body, { childList: true, subtree: true });
            }
        };

        if (document.body) {
            initGog();
        } else {
            window.addEventListener('DOMContentLoaded', initGog, { once: true });
        }

    } else if (isGogPage()) {
        const initGogStore = () => observeStoreProductPage('gog');
        if (document.body) initGogStore();
        else window.addEventListener('DOMContentLoaded', initGogStore, { once: true });

    } else if (isSteamPage()) {

        if (
            /\/app\/\d+\/[^/]+/.test(
                window.location.pathname
            )
        ) {
            if (getSteamTitleElement()) {
                captureOriginalSteamTitle();
                checkGamePage();
            } else {
                const observer =
                    new MutationObserver(
                        function () {
                            if (
                                getSteamTitleElement()
                            ) {
                                observer.disconnect();

                                captureOriginalSteamTitle();
                                checkGamePage();
                            }
                        }
                    );

                observer.observe(
                    document.documentElement,
                    {
                        childList: true,
                        subtree: true
                    }
                );

                setTimeout(
                    function () {
                        if (
                            !document.getElementById(
                                'steam-ownership-indicator'
                            )
                        ) {
                            captureOriginalSteamTitle();
                            checkGamePage();
                        }
                    },
                    1500
                );
            }
        }

        observeSteamCards();
        if (/^\/app\/\d+(?:\/|$)/.test(location.pathname)) {
            setTimeout(checkGamePage, 1200);
            setTimeout(checkGamePage, 3500);
            window.addEventListener('focus', checkGamePage);
        }
    } else if (isGgDealsPage()) {
        if (document.body) {
            observeGgDealsPage();
        } else {
            window.addEventListener('DOMContentLoaded', observeGgDealsPage, { once: true });
        }
    } else if (isSteamCommunityGamesPage()) {
        const initSteamSession = () => createSteamSessionSyncUI();
        if (document.body) initSteamSession();
        else window.addEventListener('DOMContentLoaded', initSteamSession, { once: true });
    } else if (isAmazonGamesPage()) {
        const initAmazon = function () {
            createAmazonSyncUI();
            scanAmazonCollectionBadges();
            let scanTimer = null;
            const observer = new MutationObserver(function (mutations) {
                if (!document.getElementById('steam-amazon-sync-wrapper')) {
                    createAmazonSyncUI();
                }
                const hasGameContentChange = mutations.some(mutation =>
                    [...mutation.addedNodes].some(node =>
                        node.nodeType !== Node.ELEMENT_NODE ||
                        !node.matches?.('.steam-cross-store-inline-badges, #steam-amazon-sync-wrapper')
                    )
                );
                if (!hasGameContentChange) return;
                clearTimeout(scanTimer);
                scanTimer = setTimeout(scanAmazonCollectionBadges, 250);
            });
            if (document.body) {
                observer.observe(document.body, { childList: true, subtree: true });
            }
        };

        if (document.body) {
            initAmazon();
        } else {
            window.addEventListener('DOMContentLoaded', initAmazon, { once: true });
        }
    }

})();
