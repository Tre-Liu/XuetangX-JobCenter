// Generated from packages/data-access; run node scripts/build-industry-cms-bridge.mjs.
"use strict";
(() => {
  // industry-globals:industry-globals
  var industryDataset = globalThis.INDUSTRY_MAJOR_CHAIN_DATA;
  var industryMajorSelection = globalThis.IndustryMajorSelection;

  // ../packages/industry-core/data/industry-chain-job-counts.json
  var industry_chain_job_counts_default = {
    source: {
      workbook: "\u5C97\u4F4D\u7FA4\u6C47\u603B_\u5B9A\u7A3F.xlsx",
      sheets: [
        "\u5C97\u4F4D\u7FA4\u6210\u5458",
        "\u5C97\u4F4D\u7FA4\u8BE6\u60C5"
      ],
      snapshotDate: "2026-11-24",
      sha256: "68eaa4d3549e8910f03c0c6c2fad8a48ca1ba85712ac1df4fc1cb4215976b204",
      membershipRowCount: 42663,
      basis: "\u6309\u5C97\u4F4D\u7FA4\u6210\u5458\u8868\u6240\u5217\u4EA7\u4E1A\u94FE\u62C6\u5206\u5173\u8054\uFF0C\u94FE\u5185\u6309\u5C97\u4F4DID\u548C\u5C97\u4F4D\u7FA4ID\u5206\u522B\u53BB\u91CD\u3002\u5C97\u4F4D\u7FA4\u6210\u5458\u540D\u79F0\u4E0E\u8BE6\u60C5\u8868\u540D\u79F0\u7CBE\u786E\u8FDE\u63A5\u3002"
    },
    chains: [
      {
        id: "chain-9481f42383",
        name: "\u534A\u5BFC\u4F53\u4E0E\u96C6\u6210\u7535\u8DEF\u4EA7\u4E1A\u94FE",
        jobGroupCount: 27,
        jobCount: 111
      },
      {
        id: "chain-f7b6bda244",
        name: "\u7EBA\u7EC7\u4EA7\u4E1A\u94FE",
        jobGroupCount: 41,
        jobCount: 311
      },
      {
        id: "chain-131d5e2458",
        name: "\u9AD8\u7AEF\u88C5\u5907\u4E0E\u667A\u80FD\u5236\u9020\u4EA7\u4E1A\u94FE",
        jobGroupCount: 131,
        jobCount: 1647
      },
      {
        id: "chain-f080adfe8c",
        name: "\u5DE5\u4E1A\u751F\u4EA7\u4E0E\u8BBE\u5907\u7EFC\u5408\u670D\u52A1\u4EA7\u4E1A\u94FE",
        jobGroupCount: 237,
        jobCount: 3806
      },
      {
        id: "chain-a2c0830779",
        name: "\u516C\u5171\u7BA1\u7406\u4E0E\u793E\u4F1A\u670D\u52A1\u4EA7\u4E1A\u94FE",
        jobGroupCount: 60,
        jobCount: 902
      },
      {
        id: "chain-ca3e2403b8",
        name: "\u673A\u5668\u4EBA\u4EA7\u4E1A\u94FE",
        jobGroupCount: 14,
        jobCount: 52
      },
      {
        id: "chain-9e9e843530",
        name: "\u57FA\u7840\u8BBE\u65BD\u4E0E\u57CE\u5E02\u5EFA\u8BBE\u4EA7\u4E1A\u94FE",
        jobGroupCount: 163,
        jobCount: 2881
      },
      {
        id: "chain-b4e85e2302",
        name: "\u6559\u80B2\u670D\u52A1\u4EA7\u4E1A\u94FE",
        jobGroupCount: 53,
        jobCount: 2678
      },
      {
        id: "chain-00a41d373f",
        name: "\u91D1\u878D\u670D\u52A1\u4EA7\u4E1A\u94FE",
        jobGroupCount: 37,
        jobCount: 2343
      },
      {
        id: "chain-46077db1fa",
        name: "\u5C45\u6C11\u751F\u6D3B\u4E0E\u4FEE\u7406\u670D\u52A1\u4EA7\u4E1A\u94FE",
        jobGroupCount: 50,
        jobCount: 489
      },
      {
        id: "chain-4e368ae532",
        name: "\u79D1\u5B66\u7814\u7A76\u4E0E\u79D1\u6280\u670D\u52A1\u4EA7\u4E1A\u94FE",
        jobGroupCount: 44,
        jobCount: 294
      },
      {
        id: "chain-1e25bc3077",
        name: "\u7A7A\u5929\u88C5\u5907\u4E0E\u4F4E\u7A7A\u7ECF\u6D4E\u4EA7\u4E1A\u94FE",
        jobGroupCount: 60,
        jobCount: 230
      },
      {
        id: "chain-9b646eb12e",
        name: "\u77FF\u4EA7\u8D44\u6E90\u5F00\u53D1\u4E0E\u77FF\u4E1A\u670D\u52A1\u4EA7\u4E1A\u94FE",
        jobGroupCount: 25,
        jobCount: 307
      },
      {
        id: "chain-16d104cadf",
        name: "\u65C5\u6E38\u4F4F\u5BBF\u4E0E\u4F1A\u5C55\u670D\u52A1\u4EA7\u4E1A\u94FE",
        jobGroupCount: 26,
        jobCount: 824
      },
      {
        id: "chain-b04225e061",
        name: "\u7EFF\u8272\u73AF\u4FDD\u4E0E\u8D44\u6E90\u5FAA\u73AF\u4EA7\u4E1A\u94FE",
        jobGroupCount: 48,
        jobCount: 527
      },
      {
        id: "chain-7294441cde",
        name: "\u519C\u6797\u7267\u6E14\u4E0E\u519C\u4E1A\u670D\u52A1\u4EA7\u4E1A\u94FE",
        jobGroupCount: 62,
        jobCount: 434
      },
      {
        id: "chain-6e6e267028",
        name: "\u6C7D\u8F66\u4E0E\u667A\u80FD\u7F51\u8054\u6C7D\u8F66\u4EA7\u4E1A\u94FE",
        jobGroupCount: 49,
        jobCount: 627
      },
      {
        id: "chain-ff970ee9c1",
        name: "\u8F7B\u5DE5\u5BB6\u5C45\u4E0E\u65E5\u7528\u6D88\u8D39\u54C1\u4EA7\u4E1A\u94FE",
        jobGroupCount: 41,
        jobCount: 427
      },
      {
        id: "chain-75155ff272",
        name: "\u4EBA\u5DE5\u667A\u80FD\u4EA7\u4E1A\u94FE",
        jobGroupCount: 28,
        jobCount: 184
      },
      {
        id: "chain-9950c9af20",
        name: "\u8F6F\u4EF6\u4E0E\u6570\u5B57\u5B89\u5168\u4EA7\u4E1A\u94FE",
        jobGroupCount: 62,
        jobCount: 936
      },
      {
        id: "chain-7e83ad96d8",
        name: "\u5546\u8D38\u6D41\u901A\u4E0E\u7535\u5B50\u5546\u52A1\u4EA7\u4E1A\u94FE",
        jobGroupCount: 72,
        jobCount: 9106
      },
      {
        id: "chain-29e527716f",
        name: "\u77F3\u6CB9\u5316\u5DE5\u4EA7\u4E1A\u94FE",
        jobGroupCount: 31,
        jobCount: 470
      },
      {
        id: "chain-8312fecd94",
        name: "\u98DF\u54C1\u996E\u6599\u4EA7\u4E1A\u94FE",
        jobGroupCount: 93,
        jobCount: 892
      },
      {
        id: "chain-59d9997d54",
        name: "\u6570\u636E\u8981\u7D20\u4E0E\u6570\u5B57\u7ECF\u6D4E\u4EA7\u4E1A\u94FE",
        jobGroupCount: 63,
        jobCount: 725
      },
      {
        id: "chain-2fe026fb22",
        name: "\u6587\u5316\u4F20\u5A92\u4E0E\u4F53\u80B2\u670D\u52A1\u4EA7\u4E1A\u94FE",
        jobGroupCount: 100,
        jobCount: 2672
      },
      {
        id: "chain-87cb7e671c",
        name: "\u73B0\u4EE3\u7269\u6D41\u4E0E\u4EA4\u901A\u8FD0\u8F93\u4EA7\u4E1A\u94FE",
        jobGroupCount: 82,
        jobCount: 1695
      },
      {
        id: "chain-0cacfa927a",
        name: "\u65B0\u6750\u6599\u4EA7\u4E1A\u94FE",
        jobGroupCount: 23,
        jobCount: 150
      },
      {
        id: "chain-f49e7ff713",
        name: "\u65B0\u80FD\u6E90\u4E0E\u7535\u529B\u88C5\u5907\u4EA7\u4E1A\u94FE",
        jobGroupCount: 65,
        jobCount: 1054
      },
      {
        id: "chain-5f6ad92dd2",
        name: "\u65B0\u578B\u663E\u793A\u4E0E\u865A\u62DF\u73B0\u5B9E\u4EA7\u4E1A\u94FE",
        jobGroupCount: 32,
        jobCount: 83
      },
      {
        id: "chain-e01128f97f",
        name: "\u65B0\u4E00\u4EE3\u4FE1\u606F\u57FA\u7840\u8BBE\u65BD\u4EA7\u4E1A\u94FE",
        jobGroupCount: 71,
        jobCount: 663
      },
      {
        id: "chain-866bbe01b5",
        name: "\u533B\u836F\u751F\u7269\u4E0E\u533B\u7597\u5065\u5EB7\u4EA7\u4E1A\u94FE",
        jobGroupCount: 138,
        jobCount: 2062
      },
      {
        id: "chain-42904634f9",
        name: "\u667A\u80FD\u7269\u8054\u4E0E\u6D88\u8D39\u7535\u5B50\u4EA7\u4E1A\u94FE",
        jobGroupCount: 120,
        jobCount: 695
      },
      {
        id: "chain-8cc979f8c0",
        name: "\u4E13\u4E1A\u5546\u52A1\u4E0E\u4F01\u4E1A\u8FD0\u8425\u670D\u52A1\u4EA7\u4E1A\u94FE",
        jobGroupCount: 88,
        jobCount: 4582
      }
    ]
  };

  // ../packages/data-access/navigation.mjs
  function safeReturnUrl(raw, base) {
    if (typeof raw !== "string" || !raw.trim()) return null;
    try {
      const from = new URL(base), to = new URL(raw, from);
      if (to.username || to.password) return null;
      if (from.protocol === "file:") {
        return to.protocol === "file:" && /\.html$/i.test(to.pathname) ? to.href : null;
      }
      if (!["http:", "https:"].includes(to.protocol) || to.hostname !== from.hostname) return null;
      if (from.protocol === "https:" && to.protocol !== "https:") return null;
      return to.href;
    } catch {
      return null;
    }
  }

  // ../packages/data-access/industry-state.mjs
  var INDUSTRY_STATE_KEY = "major-construction-platform:industry-research";
  var HASH_KEY = "industryState";
  var MAX_HASH_LENGTH = 1e6;
  var allCatalogChainIds = new Set(industry_chain_job_counts_default.chains.map((chain) => chain.id));
  function normalizeIndustryState(value, data = industryDataset) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return null;
    const majors = industryMajorSelection.restore(data.majors, value);
    const identities = majors.map((major) => ({ level: major.uiLevel, sourceLevel: major.sourceLevel, code: major.code, name: major.name }));
    const majorKeys = new Set(majors.map((major) => major.key));
    const currentChainIds = new Set(data.chains.map((chain) => chain.id));
    const associatedIds = new Set(data.relations.filter((relation) => majorKeys.has(relation.majorKey) && currentChainIds.has(relation.chainId)).map((relation) => relation.chainId));
    const manualIds = new Set(majors.length && Array.isArray(value.manualChainIds) ? value.manualChainIds.filter((id) => currentChainIds.has(id) || allCatalogChainIds.has(id)) : []);
    const selectedChainIds = [...new Set((Array.isArray(value.selectedChainIds) ? value.selectedChainIds : []).filter((id) => associatedIds.has(id) || manualIds.has(id)))];
    const manualChainIds = selectedChainIds.filter((id) => manualIds.has(id) && !associatedIds.has(id));
    const matchingMode = majors.length > 0 && (value.matchingMode === "job-name" || value.matchingMode === "school-data") ? value.matchingMode : "chain";
    const schoolChainIds = [...new Set((majors.length && Array.isArray(value.schoolChainIds) ? value.schoolChainIds : []).filter((id) => currentChainIds.has(id) || allCatalogChainIds.has(id)))];
    const jobModeReady = matchingMode === "job-name" && value.initialized === true;
    const disabledIds = Array.isArray(value.disabledJobIds) ? value.disabledJobIds : [];
    const jobs = jobModeReady || disabledIds.length ? industryMajorSelection.matchJobs(majors) : [];
    const matchedJobs = jobModeReady ? jobs : [];
    const jobIds = new Set(jobs.map((job) => job.id));
    const disabledJobIds = [...new Set(disabledIds.filter((id) => jobIds.has(id)))];
    const graduateAnalysisEnabled = value.graduateAnalysisEnabled !== false;
    return {
      initialized: matchingMode === "job-name" ? matchedJobs.length > 0 : matchingMode === "school-data" ? schoolChainIds.length > 0 : selectedChainIds.length > 0,
      matchingMode,
      selectedChainIds,
      manualChainIds,
      schoolChainIds,
      disabledJobIds,
      matchedJobs,
      graduateAnalysisEnabled,
      officialMajors: identities,
      officialMajor: identities[0] || null,
      ...typeof value.selectedAt === "string" && Number.isFinite(Date.parse(value.selectedAt)) ? { selectedAt: value.selectedAt } : {}
    };
  }
  function readIndustryCmsState(hash, data = industryDataset) {
    if (typeof hash !== "string" || hash.length > MAX_HASH_LENGTH) return null;
    try {
      const encoded = new URLSearchParams(hash.replace(/^#/, "")).get(HASH_KEY);
      if (!encoded) return null;
      const payload = JSON.parse(encoded);
      if (payload?.version !== 1) return null;
      return normalizeIndustryState(payload.industryResearch, data);
    } catch {
      return null;
    }
  }
  function safeIndustryReturnUrl(value, baseUrl) {
    const safe = safeReturnUrl(value, baseUrl);
    if (!safe) return null;
    const target = new URL(safe);
    return target.protocol === "file:" && target.host ? null : safe;
  }
  function attachState(url, state, data) {
    const normalized = normalizeIndustryState(state, data);
    if (normalized) {
      const hash = new URLSearchParams(url.hash.slice(1));
      hash.set(HASH_KEY, JSON.stringify({ version: 1, industryResearch: normalized }));
      url.hash = hash.toString();
    }
    return url.href;
  }
  function createIndustryCmsUrl(target, { state, returnTo, majorName, baseUrl, data = industryDataset } = {}) {
    const url = new URL(target, baseUrl);
    url.searchParams.set("entry", "industry");
    if (majorName) url.searchParams.set("majorName", majorName);
    const safeReturn = safeIndustryReturnUrl(returnTo, baseUrl || url.href);
    if (safeReturn) url.searchParams.set("returnTo", safeReturn);
    else url.searchParams.delete("returnTo");
    return attachState(url, state, data);
  }
  function createIndustryReturnUrl(returnTo, state, baseUrl, data = industryDataset) {
    const safeReturn = safeIndustryReturnUrl(returnTo, baseUrl);
    return safeReturn ? attachState(new URL(safeReturn), state, data) : null;
  }

  // ../packages/data-access/industry-browser.mjs
  function createIndustryBrowserBridge(host) {
    let memoryState = null;
    let consumed = false;
    let memoryOnly = false;
    const replaceHash = (url) => {
      try {
        if (!host.history?.replaceState) throw new Error("History API unavailable");
        host.history.replaceState(null, "", url);
      } catch {
        host.location.hash = new URL(url).hash;
      }
    };
    const clearReturnHash = () => {
      const url = new URL(host.location.href);
      const hash = new URLSearchParams(url.hash.slice(1));
      hash.delete("industryState");
      url.hash = hash.toString();
      replaceHash(url.href);
    };
    const read = () => {
      if (memoryOnly) return memoryState;
      try {
        const saved = host.localStorage.getItem(INDUSTRY_STATE_KEY);
        memoryState = saved ? normalizeIndustryState(JSON.parse(saved)) : null;
      } catch {
        memoryOnly = true;
      }
      return memoryState;
    };
    const write = (value) => {
      const state = normalizeIndustryState(value);
      if (!state) return read();
      memoryState = state;
      try {
        host.localStorage.setItem(INDUSTRY_STATE_KEY, JSON.stringify(state));
      } catch {
        memoryOnly = true;
      }
      if (memoryOnly) {
        const url = createIndustryReturnUrl(host.location.href, state, host.location.href);
        if (url) replaceHash(url);
      }
      return state;
    };
    const consume = () => {
      if (consumed) return read();
      consumed = true;
      const incoming = readIndustryCmsState(host.location.hash);
      if (!incoming) return read();
      const state = write(incoming);
      if (!memoryOnly) clearReturnHash();
      return state;
    };
    const reset = () => {
      memoryState = null;
      clearReturnHash();
      try {
        host.localStorage.removeItem(INDUSTRY_STATE_KEY);
      } catch {
      }
    };
    const cmsUrl = (majorName = "\u667A\u80FD\u5EFA\u9020\u5DE5\u7A0B\u4E13\u4E1A") => {
      const returnTo = new URL(host.location.href);
      if (returnTo.searchParams.get("view") === "industry-research-admin") {
        for (const key of ["view", "entry", "majorName"]) returnTo.searchParams.delete(key);
      }
      const hash = new URLSearchParams(returnTo.hash.slice(1));
      hash.delete("industryState");
      returnTo.hash = hash.toString();
      return createIndustryCmsUrl("./industry-research-admin.html", {
        state: read(),
        majorName,
        returnTo: returnTo.href,
        baseUrl: host.location.href
      });
    };
    const legacyRedirectUrl = () => {
      const url = new URL(host.location.href);
      return url.searchParams.get("view") === "industry-research-admin" ? cmsUrl(url.searchParams.get("majorName") || "\u667A\u80FD\u5EFA\u9020\u5DE5\u7A0B\u4E13\u4E1A") : null;
    };
    return { read, write, consume, reset, cmsUrl, legacyRedirectUrl };
  }

  // src/app/industry-cms-bridge-entry.mjs
  globalThis.IndustryCmsBridge = createIndustryBrowserBridge(globalThis);
})();
