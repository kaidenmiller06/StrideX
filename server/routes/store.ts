import sharp from 'sharp';
import multer from 'multer';
import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { requireProfile } from '../middleware/requireProfile.js';

import { listStoreItems, createStoreItem, deleteStoreItem } from '../queries/store.js';
import { deleteStoreImage, uploadStoreImage, keyFromUrl } from '../../src/lib/r2.js';

const router = Router();

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];


// Configure multer to handle file uploads with max size of 5MB and only one file at a time
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
});

router.get('/', async (_req, res) => {
  try {
    const items = await listStoreItems();
    res.json({ items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch store items" });
  }
});

// users post the image
router.post('/', requireAuth, requireProfile, upload.single('image'), async (req, res) => {
  if (!req.file || !ALLOWED_TYPES.includes(req.file.mimetype))
    return res.status(422).json({error: 'Please upload a JPG, PNG or WebP image.'});

  if (!req.body.name || typeof req.body.name !== 'string' || req.body.name.trim() === '') {
    return res.status(422).json({error: 'Please provide a name for the store item.'});
  }

  let webp: Buffer;
  try {
    webp = await sharp(req.file.buffer)
      .rotate()
      .resize({ width: 1024, height: 1024, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer();
  } catch (err) {
    return res.status(422).json({error: 'That file could not be read as an image.' });
  }

  try {
    const imageUrl = await uploadStoreImage(res.locals.userId, webp);
    try {
      const item = await createStoreItem(imageUrl, req.body.name, req.body.description, res.locals.userId);
      res.status(201).json({item});
    } catch (err) {
      await deleteStoreImage(keyFromUrl(imageUrl)).catch(() => {});
      throw err;
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({error: 'Failed to upload image.'});
  }
});

// makes it so only the owner can delete their item
router.delete('/:id', requireAuth, requireProfile, async (req, res) => {
  if (typeof req.params.id !== 'string') return res.status(400).json({error: 'Invalid item ID'});
  const imageUrl = await deleteStoreItem(req.params.id, res.locals.userId);
  if (!imageUrl) return res.status(404).json({error: 'Not found or not yours'});
  
  try {
    await deleteStoreImage(keyFromUrl(imageUrl));
  } catch (err) {
    console.error('Failed to delete store image from R2', err);
  }
  res.status(204).send();
});


export default router;