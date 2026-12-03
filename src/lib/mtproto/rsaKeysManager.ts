/*
 * Originally from:
 * https://github.com/zhukov/webogram
 * Copyright (C) 2014 Igor Zhukov <igor.beatle@gmail.com>
 * https://github.com/zhukov/webogram/blob/master/LICENSE
 */

import {TLSerialization} from '@lib/mtproto/tl_utils';
import cryptoWorker from '@lib/crypto/cryptoMessagePort';
import Modes from '@config/modes';
import bytesFromHex from '@helpers/bytes/bytesFromHex';
import bytesToHex from '@helpers/bytes/bytesToHex';
import bigInt from 'big-integer';

export type RSAPublicKeyHex = {
  modulus: string,
  exponent: string
};

export class RSAKeysManager {
  private testPublicKeysHex: RSAPublicKeyHex[] = [{
    modulus: 'd9a6f8fdf217b452dfe77ed39e9a641c7c2005cab05d2adc575534319ead5012800127a2e786d3837ac146111bb287799182989692ae74c65d2313774faf01cb72da2a336a6fc83b6cac2942f7f7466719d3a61c4d5c99445dd204ae0779c76ea84c7b41261d9006eba2f34245383b9447e60aa0f8df07a5cce17b39a1b775d22a0a06ea5a7859cfe9d635bb3677275f35c673f7f0af0ef76d80caa4cd5c0d89f44684f4c415f2bad1afb79bc200242483c298faf85c96dd2f62dab3738d0e8d1869803e03d3bd663d68b3e7f959a523824fc51535129a270daf60e42936b346e70882eaae0d270912b0ccc65e5ed0c33cb5e576a910a727d36dc304beb1f17d',
    exponent: '010001'
  }];

  private publisKeysHex: RSAPublicKeyHex[] = [{
    modulus: 'd9a6f8fdf217b452dfe77ed39e9a641c7c2005cab05d2adc575534319ead5012800127a2e786d3837ac146111bb287799182989692ae74c65d2313774faf01cb72da2a336a6fc83b6cac2942f7f7466719d3a61c4d5c99445dd204ae0779c76ea84c7b41261d9006eba2f34245383b9447e60aa0f8df07a5cce17b39a1b775d22a0a06ea5a7859cfe9d635bb3677275f35c673f7f0af0ef76d80caa4cd5c0d89f44684f4c415f2bad1afb79bc200242483c298faf85c96dd2f62dab3738d0e8d1869803e03d3bd663d68b3e7f959a523824fc51535129a270daf60e42936b346e70882eaae0d270912b0ccc65e5ed0c33cb5e576a910a727d36dc304beb1f17d',
    exponent: '010001'
  }];

  private publicKeysParsed: {
    [hex: string]: RSAPublicKeyHex
  } = {};
  private prepared = false;
  private preparePromise: Promise<void> = null;

  constructor() {
    if(Modes.test) {
      this.publisKeysHex = this.testPublicKeysHex;
    }
  }

  public prepare(): Promise<void> {
    if(this.preparePromise) return this.preparePromise;
    else if(this.prepared) {
      return Promise.resolve();
    }

    return this.preparePromise = Promise.all(this.publisKeysHex.map((keyParsed) => {
      const RSAPublicKey = new TLSerialization();
      RSAPublicKey.storeBytes(bytesFromHex(keyParsed.modulus), 'n');
      RSAPublicKey.storeBytes(bytesFromHex(keyParsed.exponent), 'e');

      const buffer = RSAPublicKey.getBuffer();

      return cryptoWorker.invokeCrypto('sha1', buffer).then((bytes) => {
        const fingerprintBytes = bytes.slice(-8);
        fingerprintBytes.reverse();

        this.publicKeysParsed[bytesToHex(fingerprintBytes).toLowerCase()] = {
          modulus: keyParsed.modulus,
          exponent: keyParsed.exponent
        };
      });
    })).then(() => {
      this.prepared = true;
      this.preparePromise = null;
    });
  }

  public async select(fingerprints: Array<string>) {
    await this.prepare();

    for(let i = 0; i < fingerprints.length; ++i) {
      let fingerprintHex = bigInt(fingerprints[i]).toString(16).toLowerCase();

      if(fingerprintHex.length < 16) {
fingerprintHex = new Array(16 - fingerprintHex.length).fill('0').join('') + fingerprintHex;
      }

      const foundKey = this.publicKeysParsed[fingerprintHex];
      if(foundKey) {
        return Object.assign({
          fingerprint: fingerprints[i]
        }, foundKey);
      }
    }
  }
}

export default new RSAKeysManager();
