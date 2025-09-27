export interface EncryptResult {
  token: string
}

async function importPasswordKey(password: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits', 'deriveKey'],
  )
}

async function deriveAesGcmKey(keyMaterial: CryptoKey, salt: ArrayBuffer, keyUsage: KeyUsage[]): Promise<CryptoKey> {
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 10000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    keyUsage,
  )
}

export function useCrypto() {
  const encrypt = async (data: unknown, password: string): Promise<EncryptResult> => {
    const dataString = JSON.stringify(data)
    const encodedData = new TextEncoder().encode(dataString)

    // * Генерируем случайную соль
    const salt = crypto.getRandomValues(new Uint8Array(16))
    const keyMaterial = await importPasswordKey(password)
    const key = await deriveAesGcmKey(keyMaterial, salt.buffer, ['encrypt'])

    // * Генерируем случайный IV
    const iv = crypto.getRandomValues(new Uint8Array(12))
    const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encodedData)

    // * Объединяем соль, IV и зашифрованные данные
    const result = new Uint8Array(salt.length + iv.length + encrypted.byteLength)
    result.set(salt, 0)
    result.set(iv, salt.length)
    result.set(new Uint8Array(encrypted), salt.length + iv.length)

    // * Кодируем в base64
    const token = btoa(String.fromCharCode(...result))
    return { token }
  }

  const decrypt = async <T = unknown>(token: string, password: string): Promise<T> => {
    try {
      // * Проверяем валидность токена
      if (!token || token.trim() === '') {
        throw new Error('Токен пуст или некорректен')
      }

      const tokenData = Uint8Array.from(atob(token), c => c.charCodeAt(0))

      // * Проверяем минимальную длину токена
      if (tokenData.length < 28) {
        throw new Error('Токен поврежден или слишком короткий')
      }

      const salt = tokenData.slice(0, 16)
      const iv = tokenData.slice(16, 28)
      const encrypted = tokenData.slice(28)

      const keyMaterial = await importPasswordKey(password)
      const key = await deriveAesGcmKey(keyMaterial, salt.buffer, ['decrypt'])

      const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, encrypted)
      const decryptedString = new TextDecoder().decode(decrypted)

      if (!decryptedString || decryptedString.trim() === '') {
        throw new Error('Неверный пароль или поврежденные данные')
      }

      return JSON.parse(decryptedString) as T
    }
    catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('Токен') || error.message.includes('поврежден')) {
          throw error
        }
        throw new Error('Неверный пароль или поврежденные данные')
      }
      throw new Error('Неизвестная ошибка при дешифровке')
    }
  }

  return { encrypt, decrypt }
}
