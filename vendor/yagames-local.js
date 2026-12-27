/* Local replacement for https://yandex.ru/games/sdk/v2.
 * Same entry points as the Yandex Games SDK, with no network access: no ads, no purchases,
 * no account. Player data is kept in this browser's localStorage. */
(function () {
  "use strict";
  var KEY = "yagames-local:" + location.pathname.replace(/[^/]*$/, "");
  function read(k) { try { return JSON.parse(localStorage.getItem(KEY + k)) || {}; } catch (e) { return {}; } }
  function write(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) {} }
  function pick(o, keys) {
    if (!keys) return o;
    var r = {}; keys.forEach(function (k) { if (k in o) r[k] = o[k]; }); return r;
  }
  function call(cb, name, arg) { if (cb && typeof cb[name] === "function") cb[name](arg); }
  function later(fn) { setTimeout(fn, 0); }
  function unavailable(what) { return function () { return Promise.reject(new Error(what + " is not available")); }; }
  var none = function () { return ""; };

  var player = {
    _personalInfo: { scopePermissions: { public_name: "forbid", avatar: "forbid" } },
    getMode: function () { return "lite"; },
    isAuthorized: function () { return false; },
    getUniqueID: none, getID: none, getName: none, getPhoto: none, getAvatarSrc: none, getAvatarSrcSet: none,
    getIDsPerGame: function () { return Promise.resolve([]); },
    getData: function (keys) { return Promise.resolve(pick(read("data"), keys)); },
    setData: function (d) { write("data", d || {}); return Promise.resolve(true); },
    getStats: function (keys) { return Promise.resolve(pick(read("stats"), keys)); },
    setStats: function (s) { write("stats", s || {}); return Promise.resolve(true); },
    incrementStats: function (inc) {
      var s = read("stats"); Object.keys(inc || {}).forEach(function (k) { s[k] = (s[k] || 0) + inc[k]; });
      write("stats", s); return Promise.resolve({ stats: s, newKeys: [] });
    }
  };
  var lang = (navigator.language || "en").slice(0, 2);
  var mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  var ysdk = {
    environment: { app: { id: "0" }, browser: { lang: lang }, i18n: { lang: lang, tld: "com" }, payload: null },
    deviceInfo: {
      type: mobile ? "mobile" : "desktop", _type: mobile ? "mobile" : "desktop",
      isMobile: function () { return mobile; }, isDesktop: function () { return !mobile; },
      isTablet: function () { return false; }, isTV: function () { return false; }
    },
    adv: {
      showFullscreenAdv: function (o) { later(function () { call(o && o.callbacks, "onClose", false); }); },
      showRewardedVideo: function (o) {
        var cb = o && o.callbacks;
        later(function () { call(cb, "onOpen"); call(cb, "onRewarded"); call(cb, "onClose", true); });
      },
      getBannerAdvStatus: function () { return Promise.resolve({ stickyAdvIsShowing: false }); },
      showBannerAdv: function () { return Promise.resolve({}); },
      hideBannerAdv: function () { return Promise.resolve({}); }
    },
    features: { LoadingAPI: { ready: function () {} }, GameplayAPI: { start: function () {}, stop: function () {} } },
    auth: { openAuthDialog: unavailable("auth") },
    feedback: { canReview: function () { return Promise.resolve({ value: false, reason: "UNKNOWN" }); }, requestReview: function () { return Promise.resolve({ feedbackSent: false }); } },
    shortcut: { canShowPrompt: function () { return Promise.resolve({ canShow: false }); }, showPrompt: function () { return Promise.resolve({ outcome: "rejected" }); } },
    screen: { fullscreen: { status: "off", request: function () { return Promise.resolve(); }, exit: function () { return Promise.resolve(); } } },
    clipboard: { writeText: function (t) { return navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.resolve(); } },
    getPlayer: function () { return Promise.resolve(player); },
    getStorage: function () { return Promise.resolve(window.localStorage); },
    getLeaderboards: unavailable("leaderboards"),
    getPayments: unavailable("payments"),
    getFlags: function (o) { return Promise.resolve((o && o.defaultFlags) || {}); },
    isAvailableMethod: function () { return Promise.resolve(false); },
    serverTime: function () { return Date.now(); },
    on: function () {}, off: function () {}, onEvent: function () {}, dispatchEvent: function () { return Promise.resolve(); }
  };
  window.YaGames = { init: function () { return Promise.resolve(ysdk); } };
})();
