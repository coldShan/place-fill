import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const updateApi = createRequire(import.meta.url)("../extension/src/extension-update.js");

test("version comparison ignores a leading v and pads missing parts", () => {
  assert.equal(updateApi.compareVersions("v1.0.0", "0.9.9"), 1);
  assert.equal(updateApi.compareVersions("0.9", "0.9.0"), 0);
  assert.equal(updateApi.compareVersions("0.9.9", "0.10.0"), -1);
});

test("update links are limited to the place-fill repository over https", () => {
  assert.equal(updateApi.isRepositoryUrl("https://github.com/coldShan/place-fill/releases/tag/v1.0.0"), true);
  assert.equal(updateApi.isRepositoryUrl("https://github.com/coldShan/place-fill"), true);
  assert.equal(updateApi.isRepositoryUrl("http://github.com/coldShan/place-fill"), false);
  assert.equal(updateApi.isRepositoryUrl("https://github.com/coldShan/place-fill-fake"), false);
  assert.equal(updateApi.isRepositoryUrl("https://user@github.com/coldShan/place-fill"), false);
  assert.equal(updateApi.isRepositoryUrl("https://github.com:8443/coldShan/place-fill"), false);
  assert.equal(updateApi.isRepositoryUrl("javascript:alert(1)"), false);
});

test("update check reads the latest release and picks its zip asset", async () => {
  const requested = [];
  const result = await updateApi.checkExtensionUpdate({
    currentVersion: "0.9.9",
    // 与原生 fetch 一样，被当作对象方法调用（this 不是全局对象）时报错
    fetchFn: function (url) {
      if (this !== undefined && this !== globalThis) throw new TypeError("Illegal invocation");
      requested.push(url);
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve({
          tag_name: "v1.0.0",
          html_url: "https://github.com/coldShan/place-fill/releases/tag/v1.0.0",
          assets: [{ name: "notes.txt" }, { name: "place-fill-v1.0.0.zip", browser_download_url: "https://github.com/coldShan/place-fill/releases/download/v1.0.0/place-fill-v1.0.0.zip" }]
        })
      });
    }
  });
  assert.deepEqual(requested, [updateApi.LATEST_RELEASE_API_URL]);
  assert.equal(result.hasUpdate, true);
  assert.equal(result.latestVersion, "1.0.0");
  assert.match(result.downloadUrl, /place-fill-v1\.0\.0\.zip$/);
});

test("update check reports no releases on 404 and fails on other errors", async () => {
  const none = await updateApi.checkExtensionUpdate({
    currentVersion: "0.9.9",
    fetchFn: () => Promise.resolve({ ok: false, status: 404 })
  });
  assert.equal(none.noReleases, true);
  assert.equal(none.releaseUrl, updateApi.RELEASES_URL);
  await assert.rejects(
    updateApi.checkExtensionUpdate({ currentVersion: "0.9.9", fetchFn: () => Promise.resolve({ ok: false, status: 500 }) }),
    /HTTP 500/
  );
});
