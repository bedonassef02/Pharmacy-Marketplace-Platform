import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { v4 as uuid } from 'uuid';

@Injectable()
export class FilesService {
    private s3Client: S3Client;
    private bucketName: string;
    private readonly logger = new Logger(FilesService.name);

    constructor(private configService: ConfigService) {
        this.bucketName = this.configService.get<string>('S3_BUCKET')!;
        const region = this.configService.get<string>('S3_REGION') || 'us-east-1';
        const endpoint = this.configService.get<string>('S3_ENDPOINT');
        const accessKeyId = this.configService.get<string>('S3_ACCESS_KEY');
        const secretAccessKey = this.configService.get<string>('S3_SECRET_KEY');

        // For MinIO, likely need forcePathStyle: true
        const forcePathStyle = this.configService.get<string>('S3_FORCE_PATH_STYLE') === 'true';

        if (!accessKeyId || !secretAccessKey) {
            this.logger.warn('S3 credentials missing. File uploads will fail.');
        }

        this.s3Client = new S3Client({
            region,
            endpoint,
            credentials: {
                accessKeyId: accessKeyId || '',
                secretAccessKey: secretAccessKey || '',
            },
            forcePathStyle, // Required for MinIO
        });
    }

    async uploadFile(file: Express.Multer.File, folder: string = 'uploads'): Promise<{ url: string; key: string }> {
        const fileExtension = file.originalname.split('.').pop();
        const fileName = `${folder}/${uuid()}.${fileExtension}`;

        try {
            await this.s3Client.send(
                new PutObjectCommand({
                    Bucket: this.bucketName,
                    Key: fileName,
                    Body: file.buffer,
                    ContentType: file.mimetype,
                    ACL: 'public-read', // Ensure MinIO bucket policy allows this, or use presigned URLs
                }),
            );

            // Construct public URL. For MinIO local: http://localhost:9000/bucket/key
            // If endpoint is set, use it.
            const endpoint = this.configService.get<string>('S3_ENDPOINT');
            let url = `https://${this.bucketName}.s3.amazonaws.com/${fileName}`;

            if (endpoint) {
                // Determine if we need to include bucket in path (path-style) or subdomain (virtual-host-style)
                // MinIO usually needs path style: endpoint/bucket/key
                url = `${endpoint}/${this.bucketName}/${fileName}`;
            }

            return { url, key: fileName };
        } catch (error) {
            this.logger.error(`Failed to upload file: ${error.message}`, error.stack);
            throw new InternalServerErrorException('Failed to upload file');
        }
    }

    async deleteFile(key: string): Promise<void> {
        try {
            await this.s3Client.send(
                new DeleteObjectCommand({
                    Bucket: this.bucketName,
                    Key: key,
                }),
            );
        } catch (error) {
            this.logger.error(`Failed to delete file: ${error.message}`, error.stack);
            // We often swallow delete errors or just log them
        }
    }
}
