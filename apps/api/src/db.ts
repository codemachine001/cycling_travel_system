import mysql from "mysql2/promise";

export type SqlParam = string | number | boolean | null | Buffer;

export type Db = {
  execute: (sql: string, params?: SqlParam[]) => Promise<[unknown, unknown]>;
  query: (sql: string, params?: SqlParam[]) => Promise<[unknown, unknown]>;
};

export function createPool(databaseUrl: string): mysql.Pool {
  return mysql.createPool({
    uri: databaseUrl,
    waitForConnections: true,
    connectionLimit: 10,
    namedPlaceholders: false,
    dateStrings: ["DATE"],
  });
}

export function asDb(pool: mysql.Pool): Db {
  return {
    execute: (sql, params) =>
      pool.execute(sql, params) as Promise<[unknown, unknown]>,
    query: (sql, params) =>
      pool.query(sql, params) as Promise<[unknown, unknown]>,
  };
}

export function asRows<T>(rows: unknown): T[] {
  return Array.isArray(rows) ? (rows as T[]) : [];
}
