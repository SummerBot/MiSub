import { describe, it, expect } from 'vitest';
import yaml from 'js-yaml';
import { urlToClashProxy } from '../../functions/utils/url-to-clash.js';
import { convertClashProxyToUrl } from '../../functions/utils/clash-to-url.js';
import { generateBuiltinClashConfig } from '../../functions/modules/subscription/builtin-clash-generator.js';
import { convertVlessToUrl } from '../../src/utils/protocols/converters/vless.js';

const realityUrl = (extra = '') =>
    `vless://test-uuid@reality.example.com:443?encryption=none&flow=xtls-rprx-vision&fp=chrome&pbk=test-public-key&security=reality&sid=test-short-id&sni=reality.example.com&spx=%2F&${extra}type=tcp#Test-Reality`;

describe('VLESS Reality support-x25519mlkem768 backport', () => {
    it('parses an explicit true URL parameter into Clash reality-opts', () => {
        const proxy = urlToClashProxy(realityUrl('support-x25519mlkem768=true&'));

        expect(proxy['reality-opts']['support-x25519mlkem768']).toBe(true);
    });

    it('parses an explicit false URL parameter without coercing it to true', () => {
        const proxy = urlToClashProxy(realityUrl('support-x25519mlkem768=false&'));

        expect(proxy['reality-opts']['support-x25519mlkem768']).toBe(false);
    });

    it('leaves the option absent when the URL does not specify it', () => {
        const proxy = urlToClashProxy(realityUrl());

        expect(proxy['reality-opts']['support-x25519mlkem768']).toBeUndefined();
    });

    it('preserves the option when generating the built-in Clash subscription YAML', () => {
        const generated = generateBuiltinClashConfig(
            realityUrl('support-x25519mlkem768=true&')
        );
        const parsed = yaml.load(generated);

        expect(parsed.proxies).toHaveLength(1);
        expect(parsed.proxies[0]['reality-opts']['support-x25519mlkem768']).toBe(true);
    });

    it('preserves the option through the backend Clash YAML-to-VLESS URL converter', () => {
        const proxy = urlToClashProxy(realityUrl('support-x25519mlkem768=true&'));
        const url = convertClashProxyToUrl(proxy);
        const parsedAgain = urlToClashProxy(url);

        expect(new URL(url).searchParams.get('support-x25519mlkem768')).toBe('true');
        expect(parsedAgain['reality-opts']['support-x25519mlkem768']).toBe(true);
    });

    it('preserves the option through the frontend VLESS URL exporter', () => {
        const proxy = urlToClashProxy(realityUrl('support-x25519mlkem768=true&'));
        const url = convertVlessToUrl(proxy);

        expect(new URL(url).searchParams.get('support-x25519mlkem768')).toBe('true');
    });

    it('does not change ordinary Reality nodes that omit the option', () => {
        const proxy = urlToClashProxy(realityUrl());
        const url = convertClashProxyToUrl(proxy);
        const parsedAgain = urlToClashProxy(url);

        expect(new URL(url).searchParams.has('support-x25519mlkem768')).toBe(false);
        expect(parsedAgain['reality-opts']['support-x25519mlkem768']).toBeUndefined();
    });
});
