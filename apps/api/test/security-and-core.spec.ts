import { ConfigService } from '@nestjs/config';
import { CryptoService } from '../src/common/crypto.service';
import { sanitizeSvg } from '../src/common/svg-sanitizer';
import { isBotUserAgent } from '../src/common/bot-detector';

describe('Security & Core Services', () => {
  describe('CryptoService (AES-256-GCM)', () => {
    const config = new ConfigService({
      ENCRYPTION_KEY: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
    });
    const cryptoService = new CryptoService(config);

    it('encrypts and decrypts secrets round-trip', () => {
      const secret = '123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11';
      const encrypted = cryptoService.encrypt(secret);
      expect(encrypted).not.toContain(secret);
      expect(encrypted.split(':')).toHaveLength(3);
      expect(cryptoService.decrypt(encrypted)).toBe(secret);
    });

    it('throws on tampered ciphertext', () => {
      const encrypted = cryptoService.encrypt('super-secret');
      const parts = encrypted.split(':');
      parts[2] = Buffer.from('tampered').toString('base64');
      expect(() => cryptoService.decrypt(parts.join(':'))).toThrow();
    });

    it('masks secrets safely', () => {
      expect(cryptoService.mask('abcdef1234')).toBe('***1234');
      expect(cryptoService.mask('abc')).toBe('****');
    });
  });

  describe('SVG XSS Sanitizer', () => {
    it('strips script tags, event handlers, and javascript: URIs', () => {
      const malicious = `<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)">
        <script>alert("xss")</script>
        <foreignObject><iframe src="https://evil.com"></iframe></foreignObject>
        <a href="javascript:alert(2)"><path d="M0 0h24v24H0z" onclick="steal()"/></a>
      </svg>`;
      const cleaned = sanitizeSvg(malicious);
      expect(cleaned).not.toMatch(/<script/i);
      expect(cleaned).not.toMatch(/onload=/i);
      expect(cleaned).not.toMatch(/onclick=/i);
      expect(cleaned).not.toMatch(/javascript:/i);
      expect(cleaned).not.toMatch(/<foreignObject/i);
      expect(cleaned).not.toMatch(/<iframe/i);
      expect(cleaned).toContain('<svg');
      expect(cleaned).toContain('<path');
    });

    it('rejects non-SVG input', () => {
      expect(() => sanitizeSvg('<html><body>hi</body></html>')).toThrow();
    });
  });

  describe('Bot Detector', () => {
    it('identifies crawlers and accepts real browsers', () => {
      expect(isBotUserAgent('Googlebot/2.1')).toBe(true);
      expect(isBotUserAgent('curl/8.4.0')).toBe(true);
      expect(isBotUserAgent(undefined)).toBe(true);
      expect(
        isBotUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125.0'),
      ).toBe(false);
    });
  });
});
