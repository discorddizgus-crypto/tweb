/*
 * Originally from:
 * https://github.com/zhukov/webogram
 * Copyright (C) 2014 Igor Zhukov <igor.beatle@gmail.com>
 * https://github.com/zhukov/webogram/blob/master/LICENSE
 */

import type {TrueDcId} from '@types';
import {BASE_DC_ID} from '@lib/accounts/authKeyFingerprint';

export const MAIN_DOMAINS = ['web.telegram.org', 'webk.telegram.org'];
export const DEFAULT_BACKGROUND_SLUG = 'pattern';

const threads = Math.min(4, navigator.hardwareConcurrency ?? 4);

const App = {
  id: 1, // Ваш api_id для gramsrv
  hash: 'gramsrv', // Ваш api_hash для gramsrv
  pushServerKey: import.meta.env.VITE_PUSH_SERVER_KEY,
  version: import.meta.env.VITE_VERSION || '1.0.0',
  versionFull: import.meta.env.VITE_VERSION_FULL || '1.0.0',
  build: +import.meta.env.VITE_BUILD || 1,
  langPackVersion: +import.meta.env.VITE_LANG_PACK_VERSION || 1,
  langPack: 'webk',
  langPackCode: 'en',
  domains: MAIN_DOMAINS,
  baseDcId: BASE_DC_ID as TrueDcId,
  isMainDomain: MAIN_DOMAINS.includes(location.hostname),
  suffix: 'K',
  threads,
  lottieWorkers: threads,
  cryptoWorkers: threads,
  interclientBroadcastChannel: 'tgweb'
};

// * "Telegram WebK 2.2 (681)" - how the app names itself, in the main menu and under Settings
export function getAppVersionText() {
  return `Telegram Web${App.suffix} ${App.version} (${App.build})`;
}

// Блок с if(App.isMainDomain) удален, чтобы он не перезаписывал ваши ключи!

export default App;
