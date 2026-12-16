
const { sql, poolPromise } = require('../db');
const { str, currentFY, getColumns, sendError } = require('./dbHelpers');
const { savePhotos } = require('./imageUpload');
const fs = require('fs/promises');

const RESERVED = new Set([
    'SNo',
    'IP',
    'Created_By',
    'Created_On',
    'Updated_By',
    'Updated_On',
    'CreatedBy',
    'CreatedOn',
    'UpdatedBy',
    'UpdatedOn',
    'SaveAsDraft',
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
    'SHGMemberDetailsCount',
    'VODetailsCount',
]);

const blank = (v) =>
    v === undefined || v === null || String(v).trim() === '';

const asBool = (v) =>
    v === true || v === 'true' || v === 1 || v === '1';

const sqlType = (c) => {
    if (c.type === 'int') return sql.Int;
    if (c.type === 'bit') return sql.Bit;
    if (c.type === 'date') return sql.Date;
    if (c.type === 'decimal' || c.type === 'numeric') {
        return sql.Decimal(
            c.precision || 18,
            c.scale ?? 2
        );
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

    // DATE validation
    if (c.type === 'date') {
        const input = String(raw).trim();

        let value;

        // DD/MM/YYYY
        if (/^\d{2}\/\d{2}\/\d{4}$/.test(input)) {
            const [dd, mm, yyyy] = input.split('/');
            value = `${yyyy}-${mm}-${dd}`;
        }
        // YYYY-MM-DD
        else if (/^\d{4}-\d{2}-\d{2}$/.test(input)) {
            value = input;
        }
        else {
            return { error: `${name} must be in DD/MM/YYYY or YYYY-MM-DD format` };
        }

        const date = new Date(`${value}T00:00:00.000Z`);

        if (
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== value
        ) {
            return { error: `${name} is not a valid date` };
        }

        return { value };
    }

    // Length validation for string columns
    if (c.len != null && c.len !== -1 && value.length > c.len) {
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
            errors.push(
                `${prefix}${source} -> ${target}: database column does not exist`
            );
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

const farmInterventionMap = {
    Goatery: 'txtGoatery',
    Fisheries: 'txtFisheries',
    Poultry: 'txtPoultry',
    Horticulture: 'txtHorticulture',
    'Sustainable Agriculture Practices': 'txtSustainableAgriculturePractices',
    'Producer Groups': 'txtProducerGroups',
    'Integrated Farming Cluster': 'txtIntegratedFarmingCluster',
    'Livestock Development': 'txtLivestockDevelopment',
    Dairy: 'txtDairy',
    'Irrigation Support': 'txtIrrigationSupport',
    Vermicomposting: 'txtVermicomposting',
    'Agriculture Allied Livelihoods': 'txtAgricultureAlliedLivelihoods',
    'Kitchen garden/Nutri-garden': 'txtKitchenGardenNutriGarden',
};

const transformFarmInterventions = (body) => {
    const selected = String(body.chkFarmInterventions || '')
        .split(',')
        .map(value => value.trim().toLowerCase());

    for (const [label, sourceKey] of Object.entries(farmInterventionMap)) {
        const isSelected = selected.includes(label.toLowerCase());

        body[sourceKey] = isSelected
            ? (sourceKey === 'txtKitchenGardenNutriGarden' ? 1 : 'Yes')
            : null;
    }

    delete body.chkFarmInterventions;
};

exports.makeSaveHandler = (cfg) => async (req, res) => {
    const body = req.body;

    // Default audit columns: existing PMAYG tables
    // DAY-NRLM can override these through cfg.audit
    const audit = {
        ip: 'IP',
        createdBy: 'Created_By',
        createdOn: 'Created_On',
        updatedBy: 'Updated_By',
        updatedOn: 'Updated_On',
        saveAsDraft: 'SaveAsDraft',
        ...(cfg.audit || {}),
    };

    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return res.status(400).json({
            success: false,
            error: 'JSON body required',
        });
    }


    if (cfg.mainTable === 'DAYNRLMMain') {
        transformFarmInterventions(body);
    }
    const errors = [];

    if (blank(body.UserCode)) errors.push('UserCode is required');
    if (blank(body.Scheme)) errors.push('Scheme is required');

    for (const child of cfg.children || []) {
        if (child.key && body[child.key] !== undefined &&
            !Array.isArray(body[child.key])) {
            errors.push(`${child.key} must be an array`);
        }
    }

    const keyFields = {
        Phase: {
            value: 'PhaseI',
            type: sql.NVarChar(100),
        },
        Scheme: {
            value: str(body.Scheme),
            type: sql.NVarChar(100),
        },
        // FinancialYear: {
        //     value: str(body.FinancialYear, 10) || currentFY(),
        //     type: sql.NVarChar(10),
        // }, 
        FinancialYear: {
            value: String(new Date().getFullYear()),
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
    let uploadedFiles = [];

    try {
        const pool = await poolPromise;
        const mainColumns = await getColumns(pool, cfg.mainTable);

        const mainResult = pickFields(mainColumns, body, {
            map: cfg.mainMap,
            skip: new Set([
                ...keyColumns,
                'UserCode',
                'Photo1',
                'Photo2',
                ...(cfg.skip || []),
            ]),
        });

        if (Object.prototype.hasOwnProperty.call(body, 'DeviceType')) {
            const deviceColumn = mainColumns.get('DeviceType');

            if (!deviceColumn) {
                errors.push('DeviceType: database column does not exist');
            } else {
                const result = convert('DeviceType', body.DeviceType, deviceColumn);

                if (result.error) {
                    errors.push(result.error);
                } else {
                    mainResult.fields.DeviceType = {
                        value: result.value,
                        type: sqlType(deviceColumn),
                    };
                }
            }
        }

        const ignored = new Set(mainResult.ignored);
        errors.push(...mainResult.errors);

        const consumed = new Set([
            ...META_FIELDS,
            'SaveAsDraft',
            'Phase',
            'DeviceType',
            'FinancialYear',
            'Scheme',
            'Photo1',
            'Photo2',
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
                    'SHGMemberDetailsCount',
                    'VODetailsCount',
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

        // Ensure mapped photo URL columns exist before uploading files.
        for (const field of ['PhotoPath1', 'PhotoPath2']) {
            if (!mainColumns.has(field)) {
                errors.push(`${field}: database column does not exist`);
            }
        }

        if (errors.length) {
            return res.status(400).json({
                success: false,
                errors,
                unmappedFields: [...ignored],
            });
        }

        // Start transaction before duplicate check.
        // UPDLOCK + HOLDLOCK prevents simultaneous duplicate submissions.
        transaction = new sql.Transaction(pool);
        await transaction.begin();

        const duplicateRequest = new sql.Request(transaction);

        duplicateRequest.input(
            'UserCode',
            sql.NVarChar(100),
            createdBy
        );

        duplicateRequest.input(
            'WorkCode',
            sql.NVarChar(100),
            str(body.WorkCode)
        );

        const duplicateConditions = [
            `[${audit.createdBy}] = @UserCode`,
            '[WorkCode] = @WorkCode',
        ];

        for (const [column, source] of Object.entries(cfg.lgdKeys)) {
            duplicateRequest.input(
                `duplicate_${column}`,
                sql.Int,
                Number(body[source])
            );

            duplicateConditions.push(
                `[${column}] = @duplicate_${column}`
            );
        }

        const duplicateResult = await duplicateRequest.query(`
            DECLARE @IndiaNow DATETIME2 =
                CONVERT(
                    DATETIME2,
                    SYSDATETIMEOFFSET() AT TIME ZONE 'India Standard Time'
                );

            DECLARE @IndiaStart DATETIME2 =
                CONVERT(DATE, @IndiaNow);

            DECLARE @IndiaEnd DATETIME2 =
                DATEADD(DAY, 1, @IndiaStart);

            SELECT TOP 1 SNo
            FROM dbo.${cfg.mainTable} WITH (UPDLOCK, HOLDLOCK)
            WHERE
                ${duplicateConditions.join(' AND ')}
                AND [${audit.createdOn}] >= @IndiaStart
                AND [${audit.createdOn}] < @IndiaEnd;
        `);

        if (duplicateResult.recordset.length > 0) {
            await transaction.rollback();
            transaction = null;

            return res.status(409).json({
                success: false,
                message: 'You have already submitted data for this WorkCode at this location today.',
                code: 'DUPLICATE_WORK_UPLOAD',
            });
        }

        let photoResult;

        try {
            photoResult = await savePhotos({
                body,
                folder: cfg.imageFolder,
            });

            uploadedFiles = photoResult.savedFiles;

            for (const [field, url] of Object.entries(photoResult.fields)) {
                const column = mainColumns.get(field);

                if (!column) {
                    errors.push(`${field}: database column does not exist`);
                    continue;
                }

                const converted = convert(field, url, column);

                if (converted.error) {
                    errors.push(converted.error);
                    continue;
                }

                mainResult.fields[field] = {
                    value: converted.value,
                    type: sqlType(column),
                };
            }
        } catch (imageError) {
            console.error('Image upload failed:', imageError);

            try {
                if (transaction) {
                    await transaction.rollback();
                    transaction = null;
                }
            } catch (_) { }

            return res.status(400).json({
                success: false,
                error: imageError.message,
            });
        }

        if (errors.length) {
            try {
                if (transaction) {
                    await transaction.rollback();
                    transaction = null;
                }
            } catch (_) { }

            await Promise.all(
                uploadedFiles.map((file) => fs.unlink(file).catch(() => { }))
            );

            uploadedFiles = [];

            return res.status(400).json({
                success: false,
                errors,
                unmappedFields: [...ignored],
            });
        }

        const fields = { ...keyFields, ...mainResult.fields };
        const columns = Object.keys(fields);

        const insert = new sql.Request(transaction);

        addInputs(insert, fields);

        insert.input('auditIP', sql.NVarChar(100), str(req.ip));
        insert.input('auditSaveAsDraft', sql.Bit, draft);
        insert.input('auditCreatedBy', sql.NVarChar(100), createdBy);

        const result = await insert.query(`
                INSERT INTO dbo.${cfg.mainTable}
                (
                    ${[
                ...columns.map((c) => `[${c}]`),
                `[${audit.ip}]`,
                `[${audit.saveAsDraft}]`,
                `[${audit.createdBy}]`,
                `[${audit.createdOn}]`
            ].join(', ')}
                )
                VALUES
                (
                    ${[
                ...columns.map((c) => `@${c}`),
                '@auditIP',
                '@auditSaveAsDraft',
                '@auditCreatedBy',
                `CONVERT(DATETIME2,
                            SYSDATETIMEOFFSET() AT TIME ZONE 'India Standard Time')`
            ].join(', ')}
                );

                SELECT CAST(SCOPE_IDENTITY() AS INT) AS SNo;
            `);

        const mainSNo = result.recordset[0].SNo;

        for (const { child, rows } of childPlans) {

            for (const fields of rows) {
                const columns = Object.keys(fields);
                const insert = new sql.Request(transaction);

                addInputs(insert, fields);
                insert.input('fk', sql.Int, mainSNo);
                insert.input('auditCreatedBy', sql.NVarChar(100), createdBy);

                await insert.query(`
                    INSERT INTO dbo.${child.table}
                    (
                        ${[
                        `[${child.fk}]`,
                        ...columns.map((c) => `[${c}]`),
                        `[${audit.createdBy}]`,
                        `[${audit.createdOn}]`
                    ].join(', ')}
                    )
                    VALUES
                    (
                        ${[
                        '@fk',
                        ...columns.map((c) => `@${c}`),
                        '@auditCreatedBy',
                        `CONVERT(DATETIME2,
                            SYSDATETIMEOFFSET() AT TIME ZONE 'India Standard Time')`
                    ].join(', ')}
                    )
                `);
            }
        }
        await transaction.commit();

        // Successful commit: never clean up these files.
        uploadedFiles = [];

        const response = {
            success: true,
            message: 'Saved successfully',
            SNo: mainSNo,
        };

        if (ignored.size) {
            response.unmappedFields = [...ignored];
        }

        return res.status(201).json(response);
    } catch (error) {
        try {
            if (transaction) await transaction.rollback();
        } catch (_) { }
        await Promise.all(
            uploadedFiles.map((file) => fs.unlink(file).catch(() => { }))
        );

        console.error(`${cfg.mainTable} save failed:`, error);
        return sendError(res, error);
    }
};