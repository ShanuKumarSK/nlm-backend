const { sql } = require('../db');

const str = (v, max = 100) => {
    if (v === undefined || v === null) return null;
    const s = String(v).trim();
    return s === '' ? null : s.slice(0, max);
};

// Financial year: Apr-Mar (Dec 2026 -> "2026-27")
const currentFY = () => {
    const d = new Date();
    const start = d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1;
    return `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
};

console.log(currentFY());

// Table ke columns DB se padhta hai (ek baar, phir cache)
const colCache = new Map();
const getColumns = async (pool, table) => {
    if (colCache.has(table)) return colCache.get(table);
    const r = await pool.request()
        .input('t', sql.NVarChar(128), table)
        .query(`SELECT COLUMN_NAME AS name, DATA_TYPE AS type, CHARACTER_MAXIMUM_LENGTH AS len
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = 'dbo' AND TABLE_NAME = @t`);
    if (!r.recordset.length) throw new Error(`Table dbo.${table} not found or no access`);
    const map = new Map(r.recordset.map((c) => [c.name, { type: c.type, len: c.len }]));
    colCache.set(table, map);
    return map;
};

const sendError = (res, err) => {
    const num = err.number ?? err.originalError?.info?.number;
    const code = err.code;
    let status = 500, message = 'Internal server error';

    if (num === 2627 || num === 2601) { status = 409; message = 'Record already exists'; }
    else if (num === 547) { status = 409; message = 'Related record conflict'; }
    else if ([515, 8152, 245, 8114].includes(num)) { status = 400; message = 'Invalid or missing data'; }
    else if (num === 1205) { status = 409; message = 'Conflict, please retry'; }
    else if (code === 'ETIMEOUT' || code === 'ETIMEDOUT') { status = 504; message = 'Database timeout'; }
    else if (['ESOCKET', 'ECONNCLOSED', 'ELOGIN', 'ENOTOPEN', 'ECONNRESET'].includes(code)) {
        status = 503; message = 'Database unavailable';
    }

    const body = { success: false, error: message };
    if (process.env.NODE_ENV !== 'production') body.detail = err.message;
    return res.status(status).json(body);
};

module.exports = { str, currentFY, getColumns, sendError };