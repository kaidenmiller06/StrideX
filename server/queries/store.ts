import { pool } from "../db/pool.js";

// Shape of a singular item
export type StoreItemRow = {
  id: string
  image: string  
  name: string
  description: string
  sellerId: string 
  username: string | null
}

const COLUMNS = `id, image, name, description, seller_id AS "sellerId", (SELECT username FROM profile WHERE profile.user_id = store.seller_id) AS username`
// Returns every store item, newest first
export async function listStoreItems(): Promise<StoreItemRow[]> {
  const result = await pool.query(
    `SELECT ${COLUMNS} FROM store ORDER BY created_at DESC`
  );
  return result.rows;
}

// Inserts a new item and returns it
export async function createStoreItem(
  image: string,
  name: string,
  description: string,
  sellerId: string
): Promise<StoreItemRow> {
  const {rows} = await pool.query(
    `INSERT INTO store (image, name, description, seller_id)
     VALUES ($1, $2, $3, $4)
     RETURNING ${COLUMNS}`,
    [image, name, description, sellerId]
  );
  return rows[0];
}

// Deletes an item only if it belongs to userId, makes sure the caller can delete the file from the disk, returns null if it's a missing item
export async function deleteStoreItem(id: string, sellerId: string): Promise<string | null> {
  const {rows} = await pool.query(
    'DELETE FROM store WHERE id = $1 AND seller_id = $2 RETURNING image',
    [id, sellerId]
  );
  return rows[0]?.image ?? null;
}