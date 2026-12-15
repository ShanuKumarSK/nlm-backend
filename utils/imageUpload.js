
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const MAX_TOTAL_IMAGE_SIZE = 500 * 1024; // Combined 500 KB

const getImageData = (value, fieldName) => {
    if (value === undefined || value === null || value === '') {
        return null;
    }

    if (typeof value !== 'string') {
        throw new Error(`${fieldName} must be a Base64 string`);
    }

    let base64 = value.trim();

    // Support data:image/png;base64,... format
    if (base64.startsWith('data:')) {
        const match = base64.match(
            /^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i
        );

        if (!match) {
            throw new Error(`${fieldName} has an invalid image format`);
        }

        base64 = match[2];
    }

    // Remove whitespace from Base64
    base64 = base64.replace(/\s/g, '');

    if (!base64 || !/^[A-Za-z0-9+/]*={0,2}$/.test(base64)) {
        throw new Error(`${fieldName} contains invalid Base64 data`);
    }

    const buffer = Buffer.from(base64, 'base64');

    if (!buffer.length || buffer.toString('base64') !== base64) {
        throw new Error(`${fieldName} contains invalid Base64 data`);
    }

    // Identify actual image format using file signature
    let extension;

    if (
        buffer.length >= 8 &&
        buffer.subarray(0, 8).equals(
            Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
        )
    ) {
        extension = 'png';
    } else if (
        buffer.length >= 3 &&
        buffer[0] === 0xff &&
        buffer[1] === 0xd8 &&
        buffer[2] === 0xff
    ) {
        extension = 'jpg';
    } else if (
        buffer.length >= 12 &&
        buffer.toString('ascii', 0, 4) === 'RIFF' &&
        buffer.toString('ascii', 8, 12) === 'WEBP'
    ) {
        extension = 'webp';
    } else {
        throw new Error(`${fieldName} must be a valid PNG, JPEG or WebP image`);
    }

    return { buffer, extension };
};

// Generate filename: Scheme_DD-MM-YYYY_HHmmss_abcdef.ext
const generateFileName = (folder, extension) => {
    const now = new Date();

    const pad = (value) => String(value).padStart(2, '0');

    const date = `${pad(now.getDate())}-${pad(now.getMonth() + 1)}-${now.getFullYear()}`;

    const time = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

    // Six-character alphanumeric random string
    const random = crypto.randomBytes(4).toString('hex').slice(0, 6);

    return `${folder}_${date}_${time}_${random}.${extension}`;
};

exports.savePhotos = async ({ body, folder }) => {
    const photos = {};

    const photo1 = getImageData(body.Photo1, 'Photo1');
    const photo2 = getImageData(body.Photo2, 'Photo2');

    if (photo1) photos.Photo1 = photo1;
    if (photo2) photos.Photo2 = photo2;

    // No new photos: preserve existing database URLs.
    if (!Object.keys(photos).length) {
        return { fields: {}, savedFiles: [] };
    }

    // Physical storage path
    const uploadPath = process.env.IMAGE_UPLOAD_PATH;

    // Public URL configuration
    const publicBaseUrl = process.env.PUBLIC_BASE_URL;
    const publicImagePath = process.env.PUBLIC_IMAGE_PATH;

    if (!uploadPath || !publicBaseUrl || !publicImagePath) {
        throw new Error('Image upload configuration is missing');
    }

    if (!folder || !/^[a-zA-Z0-9_-]+$/.test(folder)) {
        throw new Error('Invalid image folder configuration');
    }

    const totalSize = Object.values(photos).reduce(
        (total, photo) => total + photo.buffer.length,
        0
    );

    if (totalSize > MAX_TOTAL_IMAGE_SIZE) {
        throw new Error(
            'Photo1 and Photo2 combined size must not exceed 500 KB'
        );
    }

    const savedFiles = [];
    const result = {};

    try {
        // Physical folder:
        // G:\NLM\WriteReadData\Photos\PMAYG
        const folderPath = path.join(uploadPath, folder);

        await fs.mkdir(folderPath, { recursive: true });

        for (const [fieldName, photo] of Object.entries(photos)) {
            const fileName = generateFileName(folder, photo.extension);

            const filePath = path.join(folderPath, fileName);

            await fs.writeFile(filePath, photo.buffer, { flag: 'wx' });

            savedFiles.push(filePath);

            // Database URL:
            // https://nlm.dord.gov.in/NLM-MobileApp/writeReadData/Photos/PMAYG/file.jpg
            const baseUrl = publicBaseUrl.replace(/\/+$/, '');
            const imagePath = publicImagePath.replace(/^\/+|\/+$/g, '');

            const dbFieldName =
                fieldName === 'Photo1' ? 'PhotoPath1' : 'PhotoPath2';

            result[dbFieldName] = `${baseUrl}/${imagePath}/${folder}/${fileName}`;
        }

        return {
            fields: result,
            savedFiles,
        };
    } catch (error) {
        // Delete only newly uploaded files if upload fails.
        await Promise.all(
            savedFiles.map((file) => fs.unlink(file).catch(() => { }))
        );

        throw error;
    }
};
