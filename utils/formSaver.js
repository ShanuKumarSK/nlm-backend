
const { sql, poolPromise } = require('../db');
const { str, currentFY, getColumns, sendError } = require('./dbHelpers');

const RESERVED = new Set([
    'SNo', 'IP', 'Created_By', 'Created_On',
    'Updated_By', 'Updated_On', 'SaveAsDraft',
]);

const META_FIELDS = new Set([
    'UserCode',
    'ProductType',
    'FormType',
    'Lattitude',
    'Latitude',
    'Longitude',
    'MaterialDetailsCount',
    'BeneficiaryDetailsCount',
    'BeneficiaryNo',
]);

const blank = (v) =>
    v === undefined || v === null || String(v).trim() === '';

const asBool = (v) =>
    v === true || v === 'true' || v === 1 || v === '1';

const sqlType = (c) => {
    if (c.type === 'int') return sql.Int;
    if (c.type === 'bit') return sql.Bit;
    if (c.type === 'decimal' || c.type === 'numeric') {
        return sql.Decimal(18, 7);
    }
    if (c.type === 'float') return sql.Float;
    return c.len === -1 ? sql.NVarChar(sql.MAX) : sql.NVarChar(c.len);
};

const convert = (name, raw, c) => {
    if (blank(raw)) return { value: null };

    if (c.type === 'int') {
        const n = Number(raw);
        return Number.isInteger(n)
            ? { value: n }
            : { error: `${name} must be a whole number` };
    }

    if (c.type === 'decimal' || c.type === 'numeric' || c.type === 'float') {
        const n = Number(raw);
        return Number.isFinite(n)
            ? { value: n }
            : { error: `${name} must be numeric` };
    }

    if (c.type === 'bit') {
        if ([true, 1, '1', 'true'].includes(raw)) return { value: 1 };
        if ([false, 0, '0', 'false'].includes(raw)) return { value: 0 };
        return { error: `${name} must be a valid boolean` };
    }

    const value = String(raw).trim();

    if (c.len !== -1 && value.length > c.len) {
        return { error: `${name} is too long (max ${c.len} characters)` };
    }

    return { value };
};

const pickFields = (cols, obj, options = {}) => {
    const { map, skip = new Set(), prefix = '' } = options;

    const fields = {};
    const errors = [];
    const ignored = [];

    const entries = map
        ? Object.entries(map)
        : Object.keys(obj).map((key) => [key, key]);

    for (const [source, target] of entries) {
        if (skip.has(source) || RESERVED.has(target)) continue;
        if (!Object.prototype.hasOwnProperty.call(obj, source)) continue;

        const raw = obj[source];
        if (raw !== null && typeof raw === 'object') continue;

        const column = cols.get(target);

        if (!column) {
            ignored.push(`${prefix}${source} -> ${target} (target column missing)`);
            continue;
        }

        const result = convert(source, raw, column);

        if (result.error) errors.push(result.error);
        else {
            fields[target] = {
                value: result.value,
                type: sqlType(column),
            };
        }
    }

    return { fields, errors, ignored };
};

const addInputs = (request, fields) => {
    Object.entries(fields).forEach(([key, field]) => {
        request.input(key, field.type, field.value);
    });
};

exports.makeSaveHandler = (cfg) => async (req, res) => {
    const body = req.body;

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return res.status(400).json({
            success: false,
            error: 'JSON body required',
        });
    }

    const errors = [];

    if (blank(body.UserCode)) errors.push('UserCode is required');
    if (blank(body.Scheme)) errors.push('Scheme is required');
    if (blank(body.Phase) && blank(body.ProductType)) {
        errors.push('Phase or ProductType is required');
    }

    for (const child of cfg.children || []) {
        if (child.key && body[child.key] !== undefined &&
            !Array.isArray(body[child.key])) {
            errors.push(`${child.key} must be an array`);
        }
    }

    const keyFields = {
        Phase: {
            value: str(body.Phase) || str(body.ProductType),
            type: sql.NVarChar(100),
        },
        Scheme: {
            value: str(body.Scheme),
            type: sql.NVarChar(100),
        },
        FinancialYear: {
            value: str(body.FinancialYear, 10) || currentFY(),
            type: sql.NVarChar(10),
        },
    };

    for (const [column, source] of Object.entries(cfg.lgdKeys)) {
        if (blank(body[source])) {
            errors.push(`${source} is required`);
            continue;
        }

        const value = Number(body[source]);

        if (!Number.isInteger(value)) {
            errors.push(`${source} must be a whole number`);
        } else {
            keyFields[column] = { value, type: sql.Int };
        }
    }

    if (errors.length) {
        return res.status(400).json({ success: false, errors });
    }

    const keyColumns = Object.keys(keyFields);
    const createdBy = str(body.UserCode);
    const draft = asBool(body.SaveAsDraft) ? 1 : 0;

    let transaction;

    try {
        const pool = await poolPromise;
        const mainColumns = await getColumns(pool, cfg.mainTable);

        const mainResult = pickFields(mainColumns, body, {
            map: cfg.mainMap,
            skip: new Set([
                ...keyColumns,
                'UserCode',
                ...(cfg.skip || []),
            ]),
        });

        const ignored = new Set(mainResult.ignored);
        errors.push(...mainResult.errors);

        const consumed = new Set([
            ...META_FIELDS,
            'SaveAsDraft',
            'Phase',
            'FinancialYear',
            'Scheme',
            ...keyColumns,
            ...Object.values(cfg.lgdKeys),
            ...Object.keys(cfg.mainMap || {}),
        ]);

        const childPlans = [];

        for (const child of cfg.children || []) {
            let rows;

            if (child.build) {
                rows = child.build(body);

                (child.consumes || []).forEach((key) => consumed.add(key));

                if (rows === null || rows === undefined) continue;
                if (!Array.isArray(rows)) {
                    errors.push(`${child.key || child.table} builder must return an array`);
                    continue;
                }
            } else if (child.key && Array.isArray(body[child.key])) {
                rows = body[child.key];
                consumed.add(child.key);
            } else {
                continue;
            }

            const childColumns = await getColumns(pool, child.table);
            const mappedRows = [];

            rows.forEach((item, index) => {
                if (!item || typeof item !== 'object' || Array.isArray(item)) {
                    errors.push(`${child.key || child.table}[${index}] must be an object`);
                    return;
                }

                const result = pickFields(childColumns, item, {
                    map: child.map,
                    skip: new Set([child.fk, ...(child.skip || [])]),
                    prefix: `${child.key || child.table}[${index}].`,
                });

                errors.push(
                    ...result.errors.map((e) => `${child.key || child.table}[${index}]: ${e}`)
                );

                result.ignored.forEach((field) => ignored.add(field));

                const knownSources = new Set(
                    child.map ? Object.keys(child.map) : Object.keys(item)
                );

                const metadata = new Set([
                    'BeneficiaryNo',
                    'BeneficiaryDetailsCount',
                    'MaterialItemNo',
                    'MaterialDetailsCount',
                ]);

                for (const key of Object.keys(item)) {
                    if (knownSources.has(key) || metadata.has(key)) continue;
                    if (RESERVED.has(key) || key === child.fk) continue;

                    ignored.add(
                        `${child.key || child.table}[${index}].${key} (no database mapping)`
                    );
                }

                mappedRows.push(result.fields);
            });

            childPlans.push({ child, rows: mappedRows });
        }

        // Identify only truly unconsumed top-level fields.
        for (const key of Object.keys(body)) {
            if (consumed.has(key)) continue;

            ignored.add(`${key} (no database mapping)`);
        }

        if (errors.length) {
            return res.status(400).json({
                success: false,
                errors,
                unmappedFields: [...ignored],
            });
        }

        transaction = new sql.Transaction(pool);
        await transaction.begin();

        const find = new sql.Request(transaction);
        addInputs(find, keyFields);

        const found = await find.query(`
            SELECT SNo
            FROM dbo.${cfg.mainTable} WITH (UPDLOCK, HOLDLOCK)
            WHERE ${keyColumns.map((c) => `[${c}] = @${c}`).join(' AND ')}
        `);

        const isUpdate = found.recordset.length > 0;
        let mainSNo;

        if (isUpdate) {
            mainSNo = found.recordset[0].SNo;

            const sets = Object.keys(mainResult.fields)
                .map((c) => `[${c}] = @${c}`);

            sets.push(
                '[IP] = @IP',
                '[SaveAsDraft] = @SaveAsDraft',
                '[Updated_By] = @Updated_By',
                '[Updated_On] = GETDATE()'
            );

            const update = new sql.Request(transaction);
            addInputs(update, mainResult.fields);

            update.input('SNo', sql.Int, mainSNo);
            update.input('IP', sql.NVarChar(100), str(req.ip));
            update.input('SaveAsDraft', sql.Bit, draft);
            update.input('Updated_By', sql.NVarChar(100), createdBy);

            await update.query(`
                UPDATE dbo.${cfg.mainTable}
                SET ${sets.join(', ')}
                WHERE SNo = @SNo
            `);
        } else {
            const fields = { ...keyFields, ...mainResult.fields };
            const columns = Object.keys(fields);
            const insert = new sql.Request(transaction);

            addInputs(insert, fields);
            insert.input('IP', sql.NVarChar(100), str(req.ip));
            insert.input('SaveAsDraft', sql.Bit, draft);
            insert.input('Created_By', sql.NVarChar(100), createdBy);

            const result = await insert.query(`
                INSERT INTO dbo.${cfg.mainTable}
                (
                    ${[
                        ...columns.map((c) => `[${c}]`),
                        '[IP]', '[SaveAsDraft]', '[Created_By]', '[Created_On]'
                    ].join(', ')}
                )
                VALUES
                (
                    ${[
                        ...columns.map((c) => `@${c}`),
                        '@IP', '@SaveAsDraft', '@Created_By', 'GETDATE()'
                    ].join(', ')}
                );

                SELECT CAST(SCOPE_IDENTITY() AS INT) AS SNo;
            `);

            mainSNo = result.recordset[0].SNo;
        }

        for (const { child, rows } of childPlans) {
            if (isUpdate) {
                await new sql.Request(transaction)
                    .input('id', sql.Int, mainSNo)
                    .query(`
                        DELETE FROM dbo.${child.table}
                        WHERE [${child.fk}] = @id
                    `);
            }

            for (const fields of rows) {
                const columns = Object.keys(fields);
                const insert = new sql.Request(transaction);

                addInputs(insert, fields);
                insert.input('fk', sql.Int, mainSNo);
                insert.input('Created_By', sql.NVarChar(100), createdBy);

                await insert.query(`
                    INSERT INTO dbo.${child.table}
                    (
                        ${[
                            `[${child.fk}]`,
                            ...columns.map((c) => `[${c}]`),
                            '[Created_By]', '[Created_On]'
                        ].join(', ')}
                    )
                    VALUES
                    (
                        ${[
                            '@fk',
                            ...columns.map((c) => `@${c}`),
                            '@Created_By', 'GETDATE()'
                        ].join(', ')}
                    )
                `);
            }
        }

        await transaction.commit();

        const response = {
            success: true,
            message: isUpdate ? 'Updated successfully' : 'Saved successfully',
            SNo: mainSNo,
        };

        if (ignored.size) response.unmappedFields = [...ignored];

        return res.status(isUpdate ? 200 : 201).json(response);
    } catch (error) {
        try {
            if (transaction) await transaction.rollback();
        } catch (_) {}

        console.error(`${cfg.mainTable} save failed:`, error);
        return sendError(res, error);
    }
};