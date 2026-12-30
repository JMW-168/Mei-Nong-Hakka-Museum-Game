const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const main = fs.readFileSync(path.join(root, 'js', 'main.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

// 館方提供 ID 前 GA4 必須停用；空網域也不可和 file:// 的空 hostname 相符。
for (const hostname of ['', 'localhost', 'jmw-168.github.io', 'persatuankebudayaanhakkagame-gif.github.io']) {
    const calls = [];
    const context = {
        window: { location: { hostname }, gtag: (...args) => calls.push(args) },
        document: { documentElement: { lang: 'zh-Hant' }, createElement() { throw new Error('不得載入 GA4 腳本'); } }
    };
    vm.createContext(context);
    vm.runInContext(main.slice(0, main.indexOf('// 完整劇情的生命週期')), context);
    context.initGa4();
    context.trackGa4Event('home_start_click');
    assert.strictEqual(calls.length, 0, `GA4 must stay disabled on "${hostname}"`);
}
assert(main.includes("trackGa4Event('home_start_click')"), 'Home start button must be tracked');
assert(main.includes("entry_id: stationId"), 'Game entries must be tracked');
assert(main.includes("entry_id: 'collection'") && main.includes("entry_type: 'collection'"), 'Collection entry must be tracked');
assert(main.includes("entry_source: 'level_select'"), 'Level-select entries must identify their source');
assert(main.includes("if (stationId === 'story') FullStoryAnalytics.start()"), 'Full-story entry must start journey tracking');
assert.strictEqual((html.match(/data-station="/g) || []).length, 5, 'Five game entry buttons must remain available');

console.log('ga4 entry tracking ok');
