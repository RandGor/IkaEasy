import assert from 'node:assert/strict';
import test from 'node:test';

test('getMines only requests data for an exact game-world hostname', async t => {
    const requests = [];
    let response;
    globalThis.chrome = {runtime: {sendMessage(message, callback) {
        requests.push(message);
        callback(response);
    }}};
    // The singleton schedules an unrelated periodic authentication check.
    t.mock.timers.enable({apis: ['setTimeout']});
    const {default: api} = await import('../js/helper/ikalogsRu.js');
    requests.length = 0;

    for (const host of ['lobby.ikariam.gameforge.com', 'xs52-ru.ikariam.gameforge.com',
        's52-ru.ikariam.gameforge.com.example', 's-ru.ikariam.gameforge.com']) {
        globalThis.location = new URL('https://' + host);
        assert.deepEqual(await api.getMines(), {});
    }
    assert.equal(requests.length, 0);

    response = {Alpha: [0, '12', 3]};
    for (const [prefix, server, world] of [['s52-ru', 'ru', 52], ['s75-fr', 'fr', 75]]) {
        globalThis.location = new URL('https://' + prefix + '.ikariam.gameforge.com');
        assert.deepEqual(await api.getMines(), response);
        assert.deepEqual(requests.shift(), {cmd: 'ajax', url: `common/world/mines?server=${server}&world=${world}`});
    }
    assert.equal(requests.length, 0);
    for (response of [null, undefined, [], false, 'unavailable']) {
        assert.deepEqual(await api.getMines(), {});
    }
});
