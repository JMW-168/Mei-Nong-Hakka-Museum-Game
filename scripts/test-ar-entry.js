// AR 入口：首頁連結、返回連結，以及 Service Worker 不得把 AR 頁換成遊戲首頁。
// 同時確認快取與儲存鍵不會碰到同網域的森美蘭遊戲（museum-web-game）。
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

const link = read('index.html').match(/<a id="arEntryLink"[^>]*>/)?.[0];
assert(link, '首頁必須有 AR 入口');
assert(link.includes('href="ar-demo/"') && link.includes('data-i18n="menu.ar"'), 'AR 入口必須開啟 ar-demo/ 並支援多語');
assert(fs.existsSync(path.join(root, 'ar-demo/index.html')), 'AR 頁必須存在');
assert(read('ar-demo/index.html').includes('href="../index.html"'), 'AR 頁必須能回遊戲首頁');
for (const locale of ['zh-Hant', 'zh-Hans']) {
    assert(/'menu\.ar': '[^']+'/.test(read(`js/i18n/${locale}.js`)), `${locale} 缺少 AR 入口文字`);
}

const scope = 'https://example.github.io/Meinong/';
const otherCaches = ['museum-web-game-shell-v162', 'museum-web-game-runtime-v162'];
const deleted = [];
const handlers = {};
const context = {
    URL, Set, Promise, Request, Response, console,
    fetch: async () => new Response('network'),
    caches: {
        keys: async () => [...otherCaches, 'meinong-hakka-game-shell-v1'],
        delete: async (name) => deleted.push(name),
        open: async () => ({ match: async () => new Response('home') }),
        match: async () => undefined
    }
};
context.self = {
    registration: { scope },
    location: { origin: new URL(scope).origin },
    clients: { claim: async () => {} },
    addEventListener: (type, handler) => { handlers[type] = handler; }
};
vm.createContext(context);
vm.runInContext(read('sw.js'), context);

const intercepted = (url) => {
    let handled = false;
    handlers.fetch({
        request: { method: 'GET', url, mode: 'navigate', headers: new Headers() },
        respondWith: (response) => { handled = true; Promise.resolve(response).catch(() => {}); },
        waitUntil() {}
    });
    return handled;
};

(async () => {
    for (const page of ['ar-demo', 'ar-demo/', 'ar-demo/index.html', 'ar-demo/?cam=low']) {
        assert.strictEqual(intercepted(scope + page), false, `${page} 不得被換成遊戲首頁`);
    }
    assert.strictEqual(intercepted(scope), true, '遊戲首頁仍由離線快取提供');

    let activation;
    handlers.activate({ waitUntil: (promise) => { activation = promise; } });
    await activation;
    assert.deepStrictEqual(deleted, ['meinong-hakka-game-shell-v1'], '只能清除本遊戲的舊快取');

    // 反向：森美蘭的清除規則是 startsWith('museum-web-game-')，不可命中本遊戲。
    const prefix = read('sw.js').match(/const CACHE_PREFIX = '([^']+)'/)[1];
    assert(!`${prefix}-shell`.startsWith('museum-web-game-'), '快取名稱不可落入森美蘭的清除範圍');

    const oldKeys = /'(?:museum-game-lang|home-music-disabled)'/;
    for (const file of ['js/i18n/i18n.js', 'js/core/HomeMusic.js']) {
        assert(!oldKeys.test(read(file)), `${file} 仍使用森美蘭的儲存鍵`);
    }
    console.log('AR entry and storage isolation ok');
})().catch((error) => { console.error(error); process.exit(1); });
