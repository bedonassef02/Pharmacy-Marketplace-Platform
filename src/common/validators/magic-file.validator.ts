import { FileValidator } from '@nestjs/common';

export class MagicFileValidator extends FileValidator {
    constructor(validationOptions: Record<string, any> = {}) {
        super(validationOptions);
    }

    async isValid(file?: Express.Multer.File): Promise<boolean> {
        if (!file || !file.buffer) return false;

        try {
            // Dynamic import for ESM package 'file-type'
            const { fileTypeFromBuffer } = await import('file-type');
            const type = await fileTypeFromBuffer(file.buffer);

            if (!type) {
                return false; // Could not detect type
            }

            const allowedMimeTypes = ['image/jpeg', 'image/png', 'application/pdf'];
            return allowedMimeTypes.includes(type.mime);
        } catch (error) {
            console.error('File validation error:', error);
            return false;
        }
    }

    buildErrorMessage(file: any): string {
        return 'File validation failed: Real file type does not match allowed types (JPEG, PNG, PDF)';
    }
}
