'use server';

import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function uploadImageToCloudinary(
    fileBuffer: Buffer,
    fileName: string
): Promise<{ secure_url: string; public_id: string }> {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: 'movies',
                resource_type: 'image',
                public_id: `movie_${Date.now()}_${fileName.replace(/\.[^/.]+$/, '')}`,
                transformation: [
                    { width: 500, height: 750, crop: 'fill', gravity: 'auto' },
                    { quality: 'auto', fetch_format: 'auto' },
                ],
            },
            (error, result) => {
                if (error) {
                    console.error('Cloudinary upload error:', error);
                    reject(error);
                } else if (result) {
                    resolve({
                        secure_url: result.secure_url,
                        public_id: result.public_id,
                    });
                } else {
                    reject(new Error('Upload failed: No result'));
                }
            }
        );

        // Create readable stream from buffer
        const { Readable } = require('stream');
        const stream = new Readable();
        stream.push(fileBuffer);
        stream.push(null);
        stream.pipe(uploadStream);
    });
}

export async function deleteImageFromCloudinary(publicId: string): Promise<void> {
    try {
        await cloudinary.uploader.destroy(publicId);
    } catch (error) {
        console.error('Cloudinary delete error:', error);
        throw error;
    }
}

// Helper to extract public_id from Cloudinary URL
export async function extractPublicId(url: string): Promise<string | null> {
    try {
        const match = url.match(/\/movies\/([^/]+)\./);
        return match ? `movies/${match[1]}` : null;
    } catch {
        return null;
    }
}
