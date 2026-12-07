import Event from './event.js';
import { getServerDomain, getServerWorld } from '../utils.js';

class IkalogsRu extends Event {
    constructor() {
        super();

        this.email = null;
        this.checkIsAuth();

        setTimeout(() => {
            this.checkIsAuth();
        }, 300000);
    }

    checkIsAuth(callback) {
        let setEmail = (email) => {
            if (email !== this.email) {
                this.email = email;
                this.emit('online', [email !== null]);
            }
        };

        chrome.runtime.sendMessage({ cmd: 'ajax', url: 'layout/user/isAuth/' }, (data) => {
            if (data && data.auth && data.email) {
                setEmail(data.email);
                callback && callback(data.email);
            } else {
                setEmail(null);
                callback && callback(null);
            }
        });
    }

    sendWorld(body) {
        chrome.runtime.sendMessage({ cmd: 'ajax', url: 'common/world/', method: 'post', body: body });
    }

    sendWorldEmptyIslands(islands) {
        chrome.runtime.sendMessage({ cmd: 'ajax', url: 'common/world/empty', method: 'post', body: {
                server: getServerDomain(),
                world: getServerWorld().substring(1),
                islands: islands.join(','),
            }
        });
    }

    getMines() {
        const match = /^s(\d+)-([a-z]+)\.ikariam\.gameforge\.com$/i.exec(location.hostname);
        if (!match) {
            return Promise.resolve({});
        }
        const [, world, server] = match;

        return new Promise(resolve => {
            chrome.runtime.sendMessage({ cmd: 'ajax', url: `common/world/mines?server=${server}&world=${world}` }, (result) => {
                resolve(result && typeof result === 'object' && !Array.isArray(result) ? result : {});
            });
        });
    }

    getBattleInfo(battleId) {
        return new Promise(resolve => {
            chrome.runtime.sendMessage(
                { cmd: 'ajax', url: `user/report/get/?id=${battleId}`, headers: { e: true } },
                response => resolve(response)
            )
        });
    }
}

export default new IkalogsRu();
