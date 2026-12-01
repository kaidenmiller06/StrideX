import { pool } from "../db/pool.js";

// Shape of a singular item
export type EventRow = {
  id: number
  title: string  
  date: string
  lat: number
  lng: number
  desc: string
  tags: string[]
  creatorId: string

}


const COLUMNS = `id, title, to_char(date, 'YYYY-MM-DD') AS date, lat, lng, description as "desc", tags, creator_id AS "creatorId"`

// Returns every store item, newest first
export async function listEvents(): Promise<EventRow[]> {
  const {rows} = await pool.query(
    `SELECT ${COLUMNS} FROM events ORDER BY date, id`
  )
  return rows
}

// Inserts a new event only if it has the same userID
export async function createEvent(
  e: Omit<EventRow, "id" | "creatorId">,
  creatorId: string
): Promise<EventRow> {
  const {rows} = await pool.query(
    `INSERT INTO store_items (title, date, lat, lng, description, tags, creator_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING ${COLUMNS}`,
    [e.title, e.date, e.lat, e.lng, e.desc, e.tags, creatorId]
  )
  return rows[0];
}

// Deletes an event only if it belongs to the userID
export async function deleteEvent(id: number, userId: string): Promise<boolean> {
  const { rowCount } = await pool.query(
    "DELETE FROM events WHERE id = $1 AND creator_id = $2",
    [id, userId]
  )
  return (rowCount ?? 0) > 0
}

// returns true if a user has a profile
export async function userHasProfile(userId: string): Promise<boolean> {
  const {rowCount} = await pool.query(
    'SELECT 1 FROM profile WHERE user_id = $1',
    [userId]
  )
  return (rowCount ?? 0) > 0;
}