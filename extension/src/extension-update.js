(function (rootScope) {
  "use strict";

  // 扩展更新检查：读取 GitHub 最新 Release，并限定更新相关链接只能指向本项目仓库
  const REPOSITORY_URL = "https://github.com/coldShan/place-fill";
  const RELEASES_URL = REPOSITORY_URL + "/releases";
  const LATEST_RELEASE_API_URL = "https://api.github.com/repos/coldShan/place-fill/releases/latest";

  function normalizeVersion(version) {
    return String(version || "")
      .trim()
      .replace(/^v/i, "");
  }

  function compareVersions(left, right) {
    const leftParts = normalizeVersion(left)
      .split(".")
      .map(function (part) {
        return Number.parseInt(part, 10) || 0;
      });
    const rightParts = normalizeVersion(right)
      .split(".")
      .map(function (part) {
        return Number.parseInt(part, 10) || 0;
      });
    const maxLength = Math.max(leftParts.length, rightParts.length);
    for (let index = 0; index < maxLength; index += 1) {
      const leftPart = leftParts[index] || 0;
      const rightPart = rightParts[index] || 0;
      if (leftPart > rightPart) return 1;
      if (leftPart < rightPart) return -1;
    }
    return 0;
  }

  // 更新相关的链接来自内容脚本消息，只放行本项目 GitHub 仓库下的 https 地址
  function isRepositoryUrl(url) {
    try {
      const parsed = new URL(String(url || ""));
      return parsed.protocol === "https:" &&
        parsed.hostname === "github.com" &&
        !parsed.username && !parsed.password && !parsed.port &&
        (parsed.pathname === "/coldShan/place-fill" || parsed.pathname.startsWith("/coldShan/place-fill/"));
    } catch (_) {
      return false;
    }
  }

  async function checkExtensionUpdate(options) {
    const opts = options || {};
    const currentVersion = normalizeVersion(opts.currentVersion);
    // 单独取出再调用：作为对象方法调用原生 fetch 会抛出 Illegal invocation
    const fetchFn = opts.fetchFn;
    const response = await fetchFn(LATEST_RELEASE_API_URL, {
      headers: {
        Accept: "application/vnd.github+json"
      }
    });
    if (response.status === 404) {
      return {
        currentVersion,
        hasUpdate: false,
        latestVersion: "",
        releaseUrl: RELEASES_URL,
        noReleases: true
      };
    }
    if (!response.ok) throw new Error(`检查更新失败（HTTP ${response.status}）`);
    const payload = await response.json();
    const latestVersion = normalizeVersion(payload && (payload.tag_name || payload.name));
    if (!latestVersion) throw new Error("未找到可用版本信息");
    const assets = Array.isArray(payload && payload.assets) ? payload.assets : [];
    const zipAsset = assets.find(function (asset) {
      return asset && typeof asset.name === "string" && asset.name.endsWith(".zip");
    });
    return {
      currentVersion,
      hasUpdate: compareVersions(latestVersion, currentVersion) > 0,
      latestVersion,
      releaseUrl: payload && payload.html_url ? payload.html_url : RELEASES_URL,
      downloadUrl: zipAsset && zipAsset.browser_download_url ? zipAsset.browser_download_url : ""
    };
  }

  const api = {
    LATEST_RELEASE_API_URL,
    RELEASES_URL,
    REPOSITORY_URL,
    checkExtensionUpdate,
    compareVersions,
    isRepositoryUrl,
    normalizeVersion
  };

  rootScope.ChromeTestDataExtensionUpdate = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
