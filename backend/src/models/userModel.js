import pool from "../config/database.js";

export async function findUserByEmail(email) {
    const [rows] = await pool.execute(
        `SELECT
      id,
      full_name,
      email,
      password_hash,
      role
    FROM users
    WHERE email = ?
    LIMIT 1`,
        [email]
    );

    return rows[0] || null;
}

export async function findUserById(id) {
    const [rows] = await pool.execute(
        `SELECT
      id,
      full_name,
      email,
      role,
      created_at
    FROM users
    WHERE id = ?
    LIMIT 1`,
        [id]
    );

    return rows[0] || null;
}

export async function createUser({
    fullName,
    email,
    passwordHash
}) {
    const [result] = await pool.execute(
        `INSERT INTO users
      (full_name, email, password_hash, role)
    VALUES (?, ?, ?, 'guest')`,
        [fullName, email, passwordHash]
    );

    return findUserById(result.insertId);
}