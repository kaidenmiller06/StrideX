import { randomUUID } from 'node:crypto';
import { S3Client, ListObjectsV2Command, PutObjectCommand, DeleteObjectCommand, DeleteObjectsCommand } from '@aws-sdk/client-s3';

/**
 * S3Client configured for Cloudflare R2 storage. This client is used to upload and delete user avatars.
 */
export const r2 = new S3Client({
  region: 'auto',
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
  requestChecksumCalculation: 'WHEN_REQUIRED',
  responseChecksumValidation: 'WHEN_REQUIRED',
});

/**
 * Uploads a user's avatar to Cloudflare R2 storage.
 * The avatar is stored in the "avatars" folder with the user's ID as the filename.
 * The function returns the public URL of the uploaded avatar.
 * @param userId - The ID of the user whose avatar is being uploaded
 * @param body - The image data as a Buffer (webp format)
 */
export async function uploadAvatar(userId: string, body: Buffer) {
  const key = `avatars/${userId}.webp`;
  await r2.send(new PutObjectCommand({
    Bucket: process.env.R2_BUCKET!,
    Key: key,
    Body: body,
    ContentType: 'image/webp',
    CacheControl: 'public, max-age=31536000',
  }));
  // ?v= busts caches since the key stays the same on every upload
  return `${process.env.R2_PUBLIC_URL}/${key}?v=${Date.now()}`;
}

/**
 * Deletes a user's avatar from Cloudflare R2 storage.
 * @param userId - The ID of the user whose avatar is being deleted
 */
export async function deleteAvatar(userId: string) {
  await r2.send(new DeleteObjectCommand({
    Bucket: process.env.R2_BUCKET!,
    Key: `avatars/${userId}.webp`,
  }));
}

export async function uploadStoreImage(userId: string, body: Buffer) {
  const key = `store/${userId}-${randomUUID()}.webp`;
  await r2.send(new PutObjectCommand({
    Bucket: process.env.R2_BUCKET!,
    Key: key,
    Body: body,
    ContentType: `image/webp`,
    CacheControl: 'public, max-age=31536000',
  }));
  return `${process.env.R2_PUBLIC_URL}/${key}`;
}

export async function deleteStoreImage(key: string) {
  await r2.send(new DeleteObjectCommand({
    Bucket: process.env.R2_BUCKET!,
    Key: key,
  }));
}

export async function deleteAllStoreImages(userId: string) {
  let token: string | undefined;
  do {
    const list = await r2.send(new ListObjectsV2Command({
      Bucket: process.env.R2_BUCKET!,
      Prefix: `store/${userId}-`,
      ContinuationToken: token,
    }));

    const objects = list.Contents?.map((obj) => ({ Key: obj.Key! })) ?? [];
    if (objects.length > 0) {
      await r2.send(new DeleteObjectsCommand({
        Bucket: process.env.R2_BUCKET!,
        Delete: { Objects: objects, Quiet: true },
      }));
    }
    token = list.NextContinuationToken;
  } while (token);
}

export function keyFromUrl(url: string) {
  return new URL(url).pathname.slice(1);
}