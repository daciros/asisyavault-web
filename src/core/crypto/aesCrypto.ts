import CryptoJS from 'crypto-js';

const MASTER_SECRET =
  process.env.REACT_APP_ENCRYPTION_MASTER_KEY || 'CLAVE_MAESTRA_AES_256_DE_32_BYTES!';

export function deriveKeyFromSecret(secret: string): CryptoJS.lib.WordArray {
  return CryptoJS.SHA256(secret);
}

export function getMasterKey(): CryptoJS.lib.WordArray {
  return deriveKeyFromSecret(MASTER_SECRET);
}

export function getSessionKey(jwtToken: string): CryptoJS.lib.WordArray {
  return deriveKeyFromSecret(jwtToken);
}

/**
 * Cifra un texto plano con AES-256-CBC + PKCS7 y concatena IV (16 bytes) + Ciphertext en Base64.
 * Compatible 1:1 con AsisyaVault_API.Security.AesBlockCryptoService.
 */
export function encryptBlock(plainText: string, key: CryptoJS.lib.WordArray): string {
  const iv = CryptoJS.lib.WordArray.random(16);
  const encrypted = CryptoJS.AES.encrypt(plainText, key, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  const combined = iv.clone().concat(encrypted.ciphertext);
  return CryptoJS.enc.Base64.stringify(combined);
}

/**
 * Descifra un payload Base64 (IV 16 bytes + Ciphertext) usando AES-256-CBC + PKCS7.
 */
export function decryptBlock(base64Payload: string, key: CryptoJS.lib.WordArray): string {
  const fullWords = CryptoJS.enc.Base64.parse(base64Payload);
  const iv = CryptoJS.lib.WordArray.create(fullWords.words.slice(0, 4), 16);
  const ciphertext = CryptoJS.lib.WordArray.create(
    fullWords.words.slice(4),
    fullWords.sigBytes - 16
  );

  const decrypted = CryptoJS.AES.decrypt(
    { ciphertext } as CryptoJS.lib.CipherParams,
    key,
    {
      iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    }
  );

  return decrypted.toString(CryptoJS.enc.Utf8);
}
