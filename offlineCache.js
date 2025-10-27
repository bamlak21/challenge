import fs from "fs";

const CACHE_FILE = "offline-cache.json";

// read cached data
function readCache() {
  try {
    const data = fs.readFileSync(CACHE_FILE, "utf8");
    return JSON.parse(data || "[]");
  } catch {
    return [];
  }
}

//  write cached data
function writeCache(data) {
  fs.writeFileSync(CACHE_FILE, JSON.stringify(data, null, 2));
}

// add new item to cache
function cacheRequest(entry) {
  const cache = readCache();
  cache.push(entry);
  writeCache(cache);
  console.log("Saved offline:", entry);
}

// get all cached entries
function getCachedRequests() {
  return readCache();
}

// clear cache after sync
function clearCache() {
  writeCache([]);
}

export default { cacheRequest, getCachedRequests, clearCache };
