import bcrypt from 'bcrypt';
import crypto from 'crypto';
import envConfig from '../../config/env.config.js';
const ENCRYPTION_KEY = Buffer.from(envConfig.encryption.key, 'hex');
const IV_LENGTH = envConfig.encryption.iV ? parseInt(envConfig.encryption.iV) : 16;
class SecurityService {
    encrypt = (plainText) => {
        const iv = crypto.randomBytes(IV_LENGTH);
        const cipherObject = crypto.createCipheriv('aes-256-cbc', ENCRYPTION_KEY, iv);
        let cipherText = cipherObject.update(plainText, 'utf-8', 'hex');
        cipherText += cipherObject.final('hex');
        return `${iv.toString('hex')}:${cipherText}`;
    };
    decrypt = (cipher) => {
        const [iv, encryptedText] = cipher.split(':');
        const bufferdIv = Buffer.from(iv, 'hex');
        const decipherObject = crypto.createDecipheriv('aes-256-cbc', ENCRYPTION_KEY, bufferdIv);
        let decipherText = decipherObject.update(encryptedText, 'hex', 'utf-8');
        decipherText += decipherObject.final('utf-8');
        return decipherText;
    };
    hash = (plainText) => {
        return bcrypt.hash(plainText, 10);
    };
    compareTwoHashes = (hash, plainText) => {
        return bcrypt.compare(plainText, hash);
    };
}
export default SecurityService;
