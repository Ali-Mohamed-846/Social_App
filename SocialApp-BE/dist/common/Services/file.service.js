import { S3Client } from "../Clients/s3.client.js";
import { BadRequestException } from "../Utils/Errors/exception.error.js";
class FileService extends S3Client {
    async uploadFile(file, key) {
        if (!file || !key)
            new BadRequestException("File or key is missed", null, 'FILE_KEY_MISSED');
        if (!file.mimetype || !file.path)
            new BadRequestException("Mimetype or path are missed", null, "MIMETYPE_PATH_MISSED");
        const fileKey = `${key}/${file.filename}`;
        await this.putObjectClient(fileKey, file);
        return this.getSignedUrl(fileKey);
    }
    deleteFile(key) {
        return this.deleteObjectClient(key);
    }
    deleteFiles(keys) {
        return this.deleteObjectsClient(keys);
    }
}
export default FileService;
