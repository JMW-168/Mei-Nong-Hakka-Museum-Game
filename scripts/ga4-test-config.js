// 正式設定停用中，追蹤邏輯測試改用假 ID 與假網域，確保日後啟用時仍正確。
const TEST_HOST = 'ga4-delivery.test';

function withTestGa4Config(source) {
    const enabled = source
        .replace(/const GA4_MEASUREMENT_ID = '[^']*';/, "const GA4_MEASUREMENT_ID = 'G-TEST';")
        .replace(/const GA4_ALLOWED_HOST = '[^']*';/, `const GA4_ALLOWED_HOST = '${TEST_HOST}';`);
    if (!enabled.includes("'G-TEST'") || !enabled.includes(`'${TEST_HOST}'`)) {
        throw new Error('找不到 GA4 設定常數，無法套用測試設定');
    }
    return enabled;
}

module.exports = { TEST_HOST, withTestGa4Config };
