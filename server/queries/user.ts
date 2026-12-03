import { pool } from "../db/pool.js";

/**
 * Retrieves the account information for a given user ID.
 * @param userId - The ID of the user whose account information is being retrieved
 * @returns Account information if found, otherwise null
 */
export async function getUserById(userId: string) {
  const result = await pool.query(
    'SELECT id, name, email, image, "createdAt" FROM "user" WHERE id = $1',
    [userId]
  );
  return result.rows[0] ?? null;
}

/**
 * Deletes the profile and account for a given user ID.
 * @param userId - The ID of the user whose profile and account is being deleted
 * @returns True if the user was deleted, otherwise false
 */
export async function deleteUser(userId: string) {
  const { rowCount } = await pool.query(
    'DELETE FROM "user" WHERE id = $1;',
    [userId]
  );
  return rowCount === 1;
}

/**
 * Updates the profile image URL for a given user ID.
 * @param userId - The ID of the user whose image is being updated
 * @param image - The public URL of the uploaded image, or null to clear it
 * @returns True if the user was updated, otherwise false
 */
export async function updateUserImage(userId: string, image: string | null) {
  const { rowCount } = await pool.query(
    'UPDATE "user" SET image = $1, "updatedAt" = NOW() WHERE id = $2',
    [image, userId]
  );
  return rowCount === 1;
}