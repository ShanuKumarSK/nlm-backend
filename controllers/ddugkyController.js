// const { sql, poolPromise } = require('../db');

// const MAIN_TABLE = 'DDUGKYMain';
// const KEY_COLS = ['Phase', 'Scheme', 'FinancialYear', 'LGD_State_Code', 'LGD_District_Code', 'CentreName'];
// const INT_COLS = ['LGD_State_Code', 'LGD_District_Code'];
// const { savePhotos } = require('../utils/imageUpload');
// const fs = require('fs/promises');

// // ---------- helpers ----------
// const str = (v, max = 100) => {
//   if (v === undefined || v === null) return null;
//   const s = String(v).trim();
//   return s === '' ? null : s.slice(0, max);
// };

// const toInt = (v) => {
//   const n = parseInt(v, 10);
//   return Number.isNaN(n) ? null : n;
// };

// const toDecimal = (value) => {
//   if (value === undefined || value === null || String(value).trim() === '') {
//     return null;
//   }

//   const n = Number(String(value).replace(/,/g, '').trim());
//   return Number.isFinite(n) ? n : null;
// };

// const YEAR_FIELDS = [
//   ['Y2022_23', '2022-23'],
//   ['Y2023_24', '2023-24'],
//   ['Y2024_25', '2024-25'],
//   ['Y2025_26', '2025-26'],
//   ['Y2026_27', '2026-27'],
// ];

// const PHYSICAL_FINANCIAL_KEYS = [
//   'PhysicalPerformance',
//   'FinancialProgress',
//   'MonitoringParameters',
// ];

// // Financial year: Apr-Mar (Dec 2026 -> "2026-27")
// const currentFY = () => {
//   const d = new Date();
//   const start = d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1;
//   return `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
// };

// const toSeries = (value, count) => {
//   const parts = String(value ?? '').split(',').map((s) => s.trim()).filter(Boolean);
//   return Array.from({ length: count }, (_, i) => str(parts[i]));
// };

// const series = (value, n) => {
//   const o = {};
//   toSeries(value, n).forEach((v, i) => (o[`Series${i + 1}`] = v));
//   return o;
// };

// const typeOf = (c) =>
//   INT_COLS.includes(c) ? sql.Int
//     : c === 'SaveAsDraft' ? sql.Bit
//       : sql.NVarChar(c === 'SchemeImplemented' ? 20 : 100);

// // ---------- main table mapping ----------
// const buildMain = (b, req) => ({
//   Phase: str(b.Phase),
//   Scheme: str(b.Scheme),
//   FinancialYear: str(b.FinancialYear, 10) || currentFY(),
//   LGD_State_Code: toInt(b.LgdStateCode),
//   LGD_District_Code: toInt(b.LgdDistrictCode),
//   CentreName: str(b.TrainingCentreName),
//   ...(b.WorkCode !== undefined
//     ? { WorkCode: str(b.WorkCode) }
//     : {}),

//   ...(b.WorkName !== undefined
//     ? { WorkName: str(b.WorkName) }
//     : {}),
//   NamePIA: str(b.PIAName),
//   TrainingCentre: str(b.TrainingCentreName),
//   Address: str(b.TrainingCentreAddress),
//   ProjectCategory: str(b.ProjectCategory),
//   SchemeImplemented: str(b.SchemeImplemented, 20),
//   ManagerName: str(b.ManagerName),
//   ManagerGender: str(b.ManagerGender),
//   ManagerAge: str(b.ManagerAge),
//   ManagerQualification: str(b.ManagerQualification),
//   ManagerDeployed: str(b.ManagerDeployed),
//   ManagerMobile: str(b.ManagerMobile),
//   ManagerEmail: str(b.ManagerEmail),
//   GrievanceRegister: str(b.GrievanceRegister),
//   NoGrievanceRegister: str(b.RemarkGrievanceRegister),
//   NoGrievances: str(b.NoGrievances),
//   GrievancesRedressed: str(b.GrievancesRedressed),
//   PIAsQTeam: str(b.PIAsQTeam),
//   NoPIAsQTeam: str(b.RemarkPIAsQTeam),
//   PIAsChecked: str(b.PIAsChecked),
//   NoPIAsChecked: str(b.RemarkPIAsChecked),
//   NoAdvisoriesIssued: str(b.NoAdvisoriesIssued),
//   NoAdvisoriesQTeam: str(b.NoAdvisoriesQTeam),
//   StateSkillMission: str(b.StateSkillMission),
//   AdvisoryStateSkillMissionYear: str(b.AdvisoryStateSkillMissionYear),
//   AdvisoryStateSkillMissionManager: str(b.AdvisoryStateSkillMissionManager),
//   CentralGovernmentTechnical: str(b.CentralGovernmentTechnical),
//   NoAdvisoriesIssuedTechnicalYear: str(b.NoAdvisoriesIssuedTechnicalYear),
//   NoAdvisoriesIssuedTechnicalManager: str(b.NoAdvisoriesIssuedTechnicalManager),
//   TrainingActivity: str(b.TrainingActivity),
//   NoTrainingActivity: str(b.RemarkTrainingActivity),
//   TraineesRegister: str(b.TraineesRegister),
//   NoTraineesRegister: str(b.RemarkTraineesRegister),
//   TraineesAttendance: str(b.TraineesAttendance),
//   NoTraineesAttendance: str(b.RemarkTraineesAttendance),
//   AttendanceMarked: str(b.AttendanceMarked),
//   NoAttendanceMarked: str(b.RemarkAttendanceMarked),
//   CheckAttendance: str(b.CheckAttendance),
//   CheckQualityTraining: str(b.CheckQualityTraining),
//   CheckQualityPlacement: str(b.CheckQualityPlacement),
//   TraineesSatisfiedQuality: str(b.TraineesSatisfiedQuality),
//   NoTraineesSatisfiedQuality: str(b.RemarkTraineesSatisfiedQuality),
//   TraineesSatisfiedSupport: str(b.TraineesSatisfiedSupport),
//   NoTraineesSatisfiedSupport: str(b.RemarkTraineesSatisfiedSupport),
//   TraineesConfident: str(b.TraineesConfident),
//   NoTraineesConfident: str(b.RemarkTraineesConfident),
//   CentreMaintaining: str(b.CentreMaintaining),
//   NoCentreMaintaining: str(b.RemarkCentreMaintaining),
//   CheckAttendanceTrainers: str(b.CheckAttendanceTrainers),
//   // H. Additional Parameters
//   PRIMembersMobilization: str(b.PRIMembersMobilization, 500),
//   DishaCommitteeVisited: str(b.DishaCommitteeVisited, 500),
//   NewCoursesIntroduced: str(b.NewCoursesIntroduced, 500),
//   DistrictLevelStudy: str(b.DistrictLevelStudy, 500),
//   KaushalPanjeeAwareness: str(b.KaushalPanjeeAwareness, 500),
//   CourseName1: str(b.CourseName1, 500),
//   CourseName2: str(b.CourseName2, 500),
//   CourseName3: str(b.CourseName3, 500),
//   CourseName4: str(b.CourseName4, 500),
//   CourseName5: str(b.CourseName5, 500),
//   AwarenessEfforts: str(b.AwarenessEfforts, 500),
//   IP: str(req.ip),
//   Created_By: str(b.UserCode),
//   SaveAsDraft: b.SaveAsDraft === true || b.SaveAsDraft === 'true' || b.SaveAsDraft === 1 ? 1 : 0,
// });

// // ---------- child tables config ----------
// const CHILDREN = [
//   {
//     key: 'OutsourcedItems', table: 'DDUGKYItem', map: (r) => ({
//       Item: str(r.ItemName), ItemYesNo: str(r.Available), NameAgency: str(r.NameOfAgency)
//     })
//   },
//   {
//     key: 'InfraDetails', table: 'DDUGKYInfrastructure', map: (r) => ({
//       Items: str(r.ItemName), ReportedBy: str(r.ReportedBy),
//       VerifiedBy: str(r.VerifiedBy), Discrepancy: str(r.Discrepancy)
//     })
//   },
//   {
//     key: 'AttendanceCheck', table: 'DDUGKYAttendanceCheck', map: (r) => ({
//       AttendanceName: str(r.ItemName), ...series(r.Value, 6)
//     })
//   },
//   {
//     key: 'TrainingQuality', table: 'DDUGKYQualityTraining', map: (r) => ({
//       TrainingName: str(r.ItemName), ...series(r.Value, 5)
//     })
//   },
//   {
//     key: 'PlacementQuality', table: 'DDUGKYQualityPlacement', map: (r) => ({
//       QualityName: str(r.ItemName), ...series(r.Value, 5)
//     })
//   },
//   {
//     key: 'TrainerAttendance', table: 'DDUGKYTrainersAttendance', map: (r) => ({
//       Attendance: str(r.ItemName), ...series(r.Value, 5)
//     })
//   },
//   {
//     key: 'TrainingCentreDetails', table: 'DDUGKYTrainingCentre', map: (r) => ({
//       NameTrade: str(r.NameTrade), NoCandidates: str(r.NoCandidates),
//       TrainingScheduled: str(r.TrainingScheduled), NoTrainees: str(r.NoTrainees)
//     })
//   },
// ];

// // Column/table names is file se aate hain (user input se nahi), isliye safe.
// const insertRows = async (tx, table, mainSNo, createdBy, rows, mapRow) => {
//   for (const row of rows || []) {
//     const data = mapRow(row);
//     const cols = ['DDUGKYSNo', ...Object.keys(data), 'Created_By'];
//     const request = new sql.Request(tx);
//     request.input('DDUGKYSNo', sql.Int, mainSNo);
//     request.input('Created_By', sql.NVarChar(100), createdBy);
//     Object.entries(data).forEach(([k, v]) => request.input(k, sql.NVarChar(100), v));
//     await request.query(
//       `INSERT INTO dbo.${table} (${cols.join(', ')}, Created_On)
//        VALUES (${cols.map((c) => '@' + c).join(', ')}, GETDATE())`
//     );
//   }
// };



// const insertPhysicalFinancialRows = async (
//   tx,
//   mainSNo,
//   createdBy,
//   rows,
//   type
// ) => {
//   for (const row of rows || []) {
//     const name = str(row.ItemName, 250);

//     if (!name) {
//       throw new Error(`${type}: ItemName is required`);
//     }

//     const request = new sql.Request(tx);

//     request.input('DDUGKYMainSNo', sql.Int, mainSNo);
//     request.input('Name', sql.NVarChar(250), name);
//     request.input('Type', sql.NChar(2), type);
//     request.input('Created_By', sql.NVarChar(100), createdBy);

//     let columns = [
//       'DDUGKYMainSNo',
//       'Name',
//       '[Type]',
//       'Created_By',
//       'Created_On',
//     ];

//     let values = [
//       '@DDUGKYMainSNo',
//       '@Name',
//       '@Type',
//       '@Created_By',
//       'GETDATE()',
//     ];

//     if (type === 'PP' || type === 'FP') {
//       YEAR_FIELDS.forEach(([jsonKey, dbColumn]) => {
//         const value = row[jsonKey];
//         const decimalValue = toDecimal(value);

//         if (
//           value !== undefined &&
//           value !== null &&
//           String(value).trim() !== '' &&
//           decimalValue === null
//         ) {
//           throw new Error(`${type}: Invalid number in ${jsonKey} for ${name}`);
//         }

//         request.input(jsonKey, sql.Decimal(18, 2), decimalValue);
//         columns.push(`[${dbColumn}]`);
//         values.push(`@${jsonKey}`);
//       });
//     } else if (type === 'MP') {
//       request.input('Value', sql.NVarChar(500), str(row.Value, 500));
//       columns.push('[Value]');
//       values.push('@Value');
//     }

//     await request.query(`
//       INSERT INTO dbo.DDUGKYPhysicalFinancial
//       (${columns.join(', ')})
//       VALUES (${values.join(', ')})
//     `);
//   }
// };

// // ---------- error mapper & validation ----------
// const sendError = (res, err) => {
//   const num = err.number ?? err.originalError?.info?.number;
//   const code = err.code;

//   let status = 500, message = 'Internal server error';

//   if (num === 2627 || num === 2601) { status = 409; message = 'Record already exists'; }
//   else if (num === 547) { status = 409; message = 'Related record conflict'; }
//   else if (num === 515 || num === 8152 || num === 245 || num === 8114) {
//     status = 400; message = 'Invalid or missing data';
//   }
//   else if (num === 1205) { status = 409; message = 'Conflict, please retry'; }
//   else if (code === 'ETIMEOUT' || code === 'ETIMEDOUT') { status = 504; message = 'Database timeout'; }
//   else if (['ESOCKET', 'ECONNCLOSED', 'ELOGIN', 'ENOTOPEN', 'ECONNRESET'].includes(code)) {
//     status = 503; message = 'Database unavailable';
//   }

//   const body = { success: false, error: message };
//   if (process.env.NODE_ENV !== 'production') body.detail = err.message;
//   return res.status(status).json(body);
// };

// const validate = (b) => {
//   const errors = [];
//   ['LgdStateCode', 'LgdDistrictCode', 'UserCode', 'TrainingCentreName', 'Phase', 'Scheme'].forEach((k) => {
//     if (b[k] === undefined || b[k] === null || String(b[k]).trim() === '') errors.push(`${k} is required`);
//   });
//   ['LgdStateCode', 'LgdDistrictCode'].forEach((k) => {
//     if (b[k] !== undefined && b[k] !== '' && toInt(b[k]) === null) errors.push(`${k} must be a number`);
//   });
//   if (b.ManagerEmail && !/^\S+@\S+\.\S+$/.test(String(b.ManagerEmail))) errors.push('ManagerEmail is invalid');
//   CHILDREN.forEach(({ key }) => {
//     if (b[key] !== undefined && !Array.isArray(b[key])) errors.push(`${key} must be an array`);
//   });
//   PHYSICAL_FINANCIAL_KEYS.forEach((key) => {
//     if (b[key] !== undefined && !Array.isArray(b[key])) {
//       errors.push(`${key} must be an array`);
//     }
//   });
//   return errors;
// };

// // ---------- controller ----------
// exports.saveDDUGKY = async (req, res) => {
//   const b = req.body;

//   if (!b || typeof b !== 'object' || Array.isArray(b)) {
//     return res.status(400).json({ success: false, error: 'JSON body required' });
//   }
//   const errors = validate(b);
//   if (errors.length) return res.status(400).json({ success: false, errors });

//   const main = buildMain(b, req);
//   const createdBy = main.Created_By;

//   let tx;
//   let uploadedFiles = [];
//   try {
//     const pool = await poolPromise;
//     tx = new sql.Transaction(pool);
//     await tx.begin();

//     // Upload new photos only; missing/empty photos preserve existing DB URLs.
//     const photoResult = await savePhotos({
//       body: b,
//       folder: 'DDUGKY',
//     });

//     uploadedFiles = photoResult.savedFiles;

//     // Only newly uploaded image URLs are added to main-table data.
//     Object.assign(main, photoResult.fields);

//     // 1. record pehle se hai?
//     const findReq = new sql.Request(tx);
//     KEY_COLS.forEach((c) => findReq.input(c, typeOf(c), main[c]));
//     const found = await findReq.query(
//       `SELECT SNo FROM dbo.${MAIN_TABLE} WITH (UPDLOCK, HOLDLOCK)
//        WHERE ${KEY_COLS.map((c) => `${c} = @${c}`).join(' AND ')}`
//     );

//     const isUpdate = found.recordset.length > 0;
//     let mainSNo;

//     if (isUpdate) {
//       // 2a. UPDATE (key columns aur Created_By ko chhod ke)
//       mainSNo = found.recordset[0].SNo;
//       const upCols = Object.keys(main).filter((c) => !KEY_COLS.includes(c) && c !== 'Created_By');
//       const upReq = new sql.Request(tx);
//       upReq.input('SNo', sql.Int, mainSNo);
//       upReq.input('Updated_By', sql.NVarChar(100), createdBy);
//       upCols.forEach((c) => upReq.input(c, typeOf(c), main[c]));
//       await upReq.query(
//         `UPDATE dbo.${MAIN_TABLE}
//          SET ${upCols.map((c) => `${c} = @${c}`).join(', ')},
//              Updated_By = @Updated_By, Updated_On = GETDATE()
//          WHERE SNo = @SNo`
//       );
//     } else {
//       // 2b. INSERT
//       const cols = Object.keys(main);
//       const mainReq = new sql.Request(tx);
//       cols.forEach((c) => mainReq.input(c, typeOf(c), main[c]));
//       const mainRes = await mainReq.query(
//         `INSERT INTO dbo.${MAIN_TABLE} (${cols.join(', ')}, Created_On)
//          VALUES (${cols.map((c) => '@' + c).join(', ')}, GETDATE());
//          SELECT CAST(SCOPE_IDENTITY() AS INT) AS SNo;`
//       );
//       mainSNo = mainRes.recordset[0].SNo;
//     }

//     // 3. child tables: purani rows hata ke naya data daalo
//     for (const child of CHILDREN) {
//       if (!Array.isArray(b[child.key])) continue; // key nahi aayi to us table ko mat chhedo

//       if (isUpdate) {
//         await new sql.Request(tx)
//           .input('id', sql.Int, mainSNo)
//           .query(`DELETE FROM dbo.${child.table} WHERE DDUGKYSNo = @id`);
//       }
//       await insertRows(tx, child.table, mainSNo, createdBy, b[child.key], child.map);
//     }


//     // 4. Physical Performance, Financial Progress & Monitoring Parameters
//     const PF_CONFIG = [
//       { key: 'PhysicalPerformance', type: 'PP' },
//       { key: 'FinancialProgress', type: 'FP' },
//       { key: 'MonitoringParameters', type: 'MP' },
//     ];

//     for (const config of PF_CONFIG) {
//       // Payload mein array nahi aaya to existing data preserve karo
//       if (!Array.isArray(b[config.key])) continue;

//       // Update par sirf usi Type ka purana data delete karo
//       if (isUpdate) {
//         await new sql.Request(tx)
//           .input('id', sql.Int, mainSNo)
//           .input('type', sql.NChar(2), config.type)
//           .query(`
//             DELETE FROM dbo.DDUGKYPhysicalFinancial
//             WHERE DDUGKYMainSNo = @id
//               AND [Type] = @type
//           `);
//       }

//       await insertPhysicalFinancialRows(
//         tx,
//         mainSNo,
//         createdBy,
//         b[config.key],
//         config.type
//       );
//     }

//     await tx.commit();

//     // DB commit successful: uploaded files must be retained.
//     uploadedFiles = [];

//     res.status(isUpdate ? 200 : 201).json({
//       success: true,
//       message: isUpdate ? 'Updated successfully' : 'Saved successfully',
//       SNo: mainSNo,
//     });
//   } catch (err) {
//     try {
//       if (tx) await tx.rollback();
//     } catch (_) { }

//     // Remove only files uploaded by this failed request.
//     await Promise.all(
//       uploadedFiles.map((file) => fs.unlink(file).catch(() => { }))
//     );

//     console.error('saveDDUGKY failed:', err);
//     sendError(res, err);
//   }
// };















const { sql, poolPromise } = require('../db');
const { savePhotos } = require('../utils/imageUpload');
const fs = require('fs/promises');

const MAIN_TABLE = 'DDUGKYMain';

const INT_COLS = [
  'LGD_State_Code',
  'LGD_District_Code',
];

const YEAR_FIELDS = [
  ['Y2022_23', '2022-23'],
  ['Y2023_24', '2023-24'],
  ['Y2024_25', '2024-25'],
  ['Y2025_26', '2025-26'],
  ['Y2026_27', '2026-27'],
];

const PHYSICAL_FINANCIAL_KEYS = [
  'PhysicalPerformance',
  'FinancialProgress',
  'MonitoringParameters',
];

const PF_CONFIG = [
  { key: 'PhysicalPerformance', type: 'PP' },
  { key: 'FinancialProgress', type: 'FP' },
  { key: 'MonitoringParameters', type: 'MP' },
];

// ---------- helpers ----------

const str = (v, max = 100) => {
  if (v === undefined || v === null) return null;

  const s = String(v).trim();
  return s === '' ? null : s.slice(0, max);
};

const toInt = (v) => {
  const n = parseInt(v, 10);
  return Number.isNaN(n) ? null : n;
};

const toDecimal = (value) => {
  if (
    value === undefined ||
    value === null ||
    String(value).trim() === ''
  ) {
    return null;
  }

  const n = Number(String(value).replace(/,/g, '').trim());

  return Number.isFinite(n) ? n : null;
};

const currentFY = () => {
  const d = new Date();
  const start =
    d.getMonth() >= 3
      ? d.getFullYear()
      : d.getFullYear() - 1;

  return `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
};

const toSeries = (value, count) => {
  const parts = String(value ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  return Array.from(
    { length: count },
    (_, i) => str(parts[i])
  );
};

const series = (value, n) => {
  const o = {};

  toSeries(value, n).forEach((v, i) => {
    o[`Series${i + 1}`] = v;
  });

  return o;
};

const typeOf = (column) => {
  if (INT_COLS.includes(column)) return sql.Int;

  if (column === 'SaveAsDraft') return sql.Bit;

  if (column === 'WorkCode') return sql.NVarChar(100);

  return sql.NVarChar(sql.MAX);
};

const indiaDateSql = `
  CONVERT(
    DATETIME2,
    SYSDATETIMEOFFSET() AT TIME ZONE 'India Standard Time'
  )
`;

// ---------- main table mapping ----------

const buildMain = (b, req) => ({
  Phase: str(b.Phase),
  Scheme: str(b.Scheme),
  FinancialYear: str(b.FinancialYear, 10) || currentFY(),

  LGD_State_Code: toInt(b.LgdStateCode),
  LGD_District_Code: toInt(b.LgdDistrictCode),

  CentreName: str(b.TrainingCentreName),

  WorkCode: str(b.WorkCode),
  WorkName: str(b.WorkName, 500),

  NamePIA: str(b.PIAName),
  TrainingCentre: str(b.TrainingCentreName),
  Address: str(b.TrainingCentreAddress),
  ProjectCategory: str(b.ProjectCategory),

  SchemeImplemented: str(b.SchemeImplemented, 20),

  ManagerName: str(b.ManagerName),
  ManagerGender: str(b.ManagerGender),
  ManagerAge: str(b.ManagerAge),
  ManagerQualification: str(b.ManagerQualification),
  ManagerDeployed: str(b.ManagerDeployed),
  ManagerMobile: str(b.ManagerMobile),
  ManagerEmail: str(b.ManagerEmail),

  GrievanceRegister: str(b.GrievanceRegister),
  NoGrievanceRegister: str(b.RemarkGrievanceRegister),
  NoGrievances: str(b.NoGrievances),
  GrievancesRedressed: str(b.GrievancesRedressed),

  PIAsQTeam: str(b.PIAsQTeam),
  NoPIAsQTeam: str(b.RemarkPIAsQTeam),
  PIAsChecked: str(b.PIAsChecked),
  NoPIAsChecked: str(b.RemarkPIAsChecked),

  NoAdvisoriesIssued: str(b.NoAdvisoriesIssued),
  NoAdvisoriesQTeam: str(b.NoAdvisoriesQTeam),

  StateSkillMission: str(b.StateSkillMission),
  AdvisoryStateSkillMissionYear: str(
    b.AdvisoryStateSkillMissionYear
  ),
  AdvisoryStateSkillMissionManager: str(
    b.AdvisoryStateSkillMissionManager
  ),

  CentralGovernmentTechnical: str(
    b.CentralGovernmentTechnical
  ),
  NoAdvisoriesIssuedTechnicalYear: str(
    b.NoAdvisoriesIssuedTechnicalYear
  ),
  NoAdvisoriesIssuedTechnicalManager: str(
    b.NoAdvisoriesIssuedTechnicalManager
  ),

  TrainingActivity: str(b.TrainingActivity),
  NoTrainingActivity: str(b.RemarkTrainingActivity),

  TraineesRegister: str(b.TraineesRegister),
  NoTraineesRegister: str(b.RemarkTraineesRegister),

  TraineesAttendance: str(b.TraineesAttendance),
  NoTraineesAttendance: str(b.RemarkTraineesAttendance),

  AttendanceMarked: str(b.AttendanceMarked),
  NoAttendanceMarked: str(b.RemarkAttendanceMarked),

  CheckAttendance: str(b.CheckAttendance),
  CheckQualityTraining: str(b.CheckQualityTraining),
  CheckQualityPlacement: str(b.CheckQualityPlacement),

  TraineesSatisfiedQuality: str(b.TraineesSatisfiedQuality),
  NoTraineesSatisfiedQuality: str(
    b.RemarkTraineesSatisfiedQuality
  ),

  TraineesSatisfiedSupport: str(b.TraineesSatisfiedSupport),
  NoTraineesSatisfiedSupport: str(
    b.RemarkTraineesSatisfiedSupport
  ),

  TraineesConfident: str(b.TraineesConfident),
  NoTraineesConfident: str(b.RemarkTraineesConfident),

  CentreMaintaining: str(b.CentreMaintaining),
  NoCentreMaintaining: str(b.RemarkCentreMaintaining),

  CheckAttendanceTrainers: str(b.CheckAttendanceTrainers),

  // H. Additional Parameters

  PRIMembersMobilization: str(b.PRIMembersMobilization, 500),
  DishaCommitteeVisited: str(b.DishaCommitteeVisited, 500),
  NewCoursesIntroduced: str(b.NewCoursesIntroduced, 500),
  DistrictLevelStudy: str(b.DistrictLevelStudy, 500),
  KaushalPanjeeAwareness: str(b.KaushalPanjeeAwareness, 500),

  CourseName1: str(b.CourseName1, 500),
  CourseName2: str(b.CourseName2, 500),
  CourseName3: str(b.CourseName3, 500),
  CourseName4: str(b.CourseName4, 500),
  CourseName5: str(b.CourseName5, 500),

  AwarenessEfforts: str(b.AwarenessEfforts, 500),

  IP: str(req.ip),

  Created_By: str(b.UserCode),

  SaveAsDraft:
    b.SaveAsDraft === true ||
      b.SaveAsDraft === 'true' ||
      b.SaveAsDraft === 1
      ? 1
      : 0,
});

// ---------- child tables config ----------

const CHILDREN = [
  {
    key: 'OutsourcedItems',
    table: 'DDUGKYItem',
    map: (r) => ({
      Item: str(r.ItemName),
      ItemYesNo: str(r.Available),
      NameAgency: str(r.NameOfAgency),
    }),
  },

  {
    key: 'InfraDetails',
    table: 'DDUGKYInfrastructure',
    map: (r) => ({
      Items: str(r.ItemName),
      ReportedBy: str(r.ReportedBy),
      VerifiedBy: str(r.VerifiedBy),
      Discrepancy: str(r.Discrepancy),
    }),
  },

  {
    key: 'AttendanceCheck',
    table: 'DDUGKYAttendanceCheck',
    map: (r) => ({
      AttendanceName: str(r.ItemName),
      ...series(r.Value, 6),
    }),
  },

  {
    key: 'TrainingQuality',
    table: 'DDUGKYQualityTraining',
    map: (r) => ({
      TrainingName: str(r.ItemName),
      ...series(r.Value, 5),
    }),
  },

  {
    key: 'PlacementQuality',
    table: 'DDUGKYQualityPlacement',
    map: (r) => ({
      QualityName: str(r.ItemName),
      ...series(r.Value, 5),
    }),
  },

  {
    key: 'TrainerAttendance',
    table: 'DDUGKYTrainersAttendance',
    map: (r) => ({
      Attendance: str(r.ItemName),
      ...series(r.Value, 5),
    }),
  },

  {
    key: 'TrainingCentreDetails',
    table: 'DDUGKYTrainingCentre',
    map: (r) => ({
      NameTrade: str(r.NameTrade),
      NoCandidates: str(r.NoCandidates),
      TrainingScheduled: str(r.TrainingScheduled),
      NoTrainees: str(r.NoTrainees),
    }),
  },
];

// ---------- database schema helpers ----------

const getTableColumns = async (pool, table) => {
  const result = await pool
    .request()
    .input('tableName', sql.NVarChar(128), table)
    .query(`
      SELECT COLUMN_NAME
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_SCHEMA = 'dbo'
        AND TABLE_NAME = @tableName
    `);

  return result.recordset.map((r) => r.COLUMN_NAME);
};

const makeColumnMap = (columns) => {
  const map = new Map();

  columns.forEach((column) => {
    map.set(column.toLowerCase(), column);
  });

  return map;
};

const filterAvailableColumns = (
  data,
  columnMap,
  table,
  unmappedFields
) => {
  const mapped = {};

  Object.entries(data).forEach(([key, value]) => {
    const actualColumn = columnMap.get(key.toLowerCase());

    if (actualColumn) {
      mapped[actualColumn] = value;
    } else {
      unmappedFields.push(`${table}.${key} (no database column)`);
    }
  });

  return mapped;
};

const ensureRequiredColumns = (table, columnMap, required) => {
  const missing = required.filter(
    (column) => !columnMap.has(column.toLowerCase())
  );

  if (missing.length) {
    const error = new Error(
      `Required columns missing in ${table}: ${missing.join(', ')}`
    );

    error.code = 'SCHEMA_COLUMN_MISSING';
    throw error;
  }
};

const ensureTableExists = (table, columns) => {
  if (!columns.length) {
    const error = new Error(
      `Required database table does not exist: dbo.${table}`
    );

    error.code = 'SCHEMA_TABLE_MISSING';
    throw error;
  }
};

// ---------- generic INSERT helper ----------

const insertMappedRow = async (
  tx,
  table,
  data,
  columnMap,
  unmappedFields,
  options = {}
) => {
  const mapped = filterAvailableColumns(
    data,
    columnMap,
    table,
    unmappedFields
  );

  const columns = Object.keys(mapped);

  if (options.createdOn !== false) {
    const createdOnColumn = columnMap.get('created_on');

    if (createdOnColumn) {
      columns.push(createdOnColumn);
    } else {
      unmappedFields.push(`${table}.Created_On (no database column)`);
    }
  }

  if (!columns.length) return;

  const request = new sql.Request(tx);
  const values = [];

  columns.forEach((column, index) => {
    if (column.toLowerCase() === 'created_on') {
      values.push(indiaDateSql);
      return;
    }

    const param = `p${index}`;

    request.input(
      param,
      typeOf(column),
      mapped[column]
    );

    values.push(`@${param}`);
  });

  await request.query(`
    INSERT INTO dbo.[${table}]
    (${columns.map((c) => `[${c}]`).join(', ')})
    VALUES (${values.join(', ')})
  `);
};

// ---------- child table INSERT ----------

const insertRows = async (
  tx,
  table,
  mainSNo,
  createdBy,
  rows,
  mapRow,
  columnMap,
  unmappedFields
) => {
  for (const row of rows || []) {
    const data = {
      DDUGKYSNo: mainSNo,
      ...mapRow(row),
      Created_By: createdBy,
    };

    await insertMappedRow(
      tx,
      table,
      data,
      columnMap,
      unmappedFields
    );
  }
};

// ---------- Physical / Financial / Monitoring INSERT ----------

const insertPhysicalFinancialRows = async (
  tx,
  mainSNo,
  createdBy,
  rows,
  type,
  columnMap,
  unmappedFields
) => {
  for (const row of rows || []) {
    const name = str(row.ItemName, 250);

    if (!name) {
      throw new Error(`${type}: ItemName is required`);
    }

    const data = {
      DDUGKYMainSNo: mainSNo,
      Name: name,
      Type: type,
      Created_By: createdBy,
    };

    if (type === 'PP' || type === 'FP') {
      YEAR_FIELDS.forEach(([jsonKey, dbColumn]) => {
        const value = row[jsonKey];
        const decimalValue = toDecimal(value);

        if (
          value !== undefined &&
          value !== null &&
          String(value).trim() !== '' &&
          decimalValue === null
        ) {
          throw new Error(
            `${type}: Invalid number in ${jsonKey} for ${name}`
          );
        }

        data[dbColumn] = decimalValue;
      });
    }

    if (type === 'MP') {
      data.Value = str(row.Value, 500);
    }

    const mapped = filterAvailableColumns(
      data,
      columnMap,
      'DDUGKYPhysicalFinancial',
      unmappedFields
    );

    const columns = Object.keys(mapped);

    const createdOnColumn = columnMap.get('created_on');

    if (createdOnColumn) {
      columns.push(createdOnColumn);
    } else {
      unmappedFields.push(
        'DDUGKYPhysicalFinancial.Created_On (no database column)'
      );
    }

    const request = new sql.Request(tx);
    const values = [];

    columns.forEach((column, index) => {
      const lower = column.toLowerCase();

      if (lower === 'created_on') {
        values.push(indiaDateSql);
        return;
      }

      const param = `p${index}`;

      if (
        lower === '2022-23' ||
        lower === '2023-24' ||
        lower === '2024-25' ||
        lower === '2025-26' ||
        lower === '2026-27'
      ) {
        request.input(
          param,
          sql.Decimal(18, 2),
          mapped[column]
        );
      } else if (lower === 'type') {
        request.input(
          param,
          sql.NChar(2),
          mapped[column]
        );
      } else if (lower === 'ddugkymainsno') {
        request.input(
          param,
          sql.Int,
          mapped[column]
        );
      } else {
        request.input(
          param,
          sql.NVarChar(sql.MAX),
          mapped[column]
        );
      }

      values.push(`@${param}`);
    });

    await request.query(`
      INSERT INTO dbo.DDUGKYPhysicalFinancial
      (${columns.map((c) => `[${c}]`).join(', ')})
      VALUES (${values.join(', ')})
    `);
  }
};

// ---------- error mapper ----------

const sendError = (res, err) => {
  const num =
    err.number ??
    err.originalError?.info?.number;

  const code = err.code;

  let status = 500;
  let message = 'Internal server error';

  if (code === 'SCHEMA_TABLE_MISSING') {
    status = 500;
    message = err.message;
  } else if (code === 'SCHEMA_COLUMN_MISSING') {
    status = 500;
    message = err.message;
  } else if (num === 2627 || num === 2601) {
    status = 409;
    message = 'Record already exists';
  } else if (num === 547) {
    status = 409;
    message = 'Related record conflict';
  } else if (
    num === 515 ||
    num === 8152 ||
    num === 245 ||
    num === 8114
  ) {
    status = 400;
    message = 'Invalid or missing data';
  } else if (num === 1205) {
    status = 409;
    message = 'Conflict, please retry';
  } else if (
    code === 'ETIMEOUT' ||
    code === 'ETIMEDOUT'
  ) {
    status = 504;
    message = 'Database timeout';
  } else if (
    [
      'ESOCKET',
      'ECONNCLOSED',
      'ELOGIN',
      'ENOTOPEN',
      'ECONNRESET',
    ].includes(code)
  ) {
    status = 503;
    message = 'Database unavailable';
  }

  const body = {
    success: false,
    error: message,
  };

  if (process.env.NODE_ENV !== 'production') {
    body.detail = err.message;
  }

  return res.status(status).json(body);
};

// ---------- validation ----------

const validate = (b) => {
  const errors = [];

  [
    'LgdStateCode',
    'LgdDistrictCode',
    'UserCode',
    'TrainingCentreName',
    'Phase',
    'Scheme',
    'WorkCode',
  ].forEach((key) => {
    if (
      b[key] === undefined ||
      b[key] === null ||
      String(b[key]).trim() === ''
    ) {
      errors.push(`${key} is required`);
    }
  });

  [
    'LgdStateCode',
    'LgdDistrictCode',
  ].forEach((key) => {
    if (
      b[key] !== undefined &&
      b[key] !== '' &&
      toInt(b[key]) === null
    ) {
      errors.push(`${key} must be a number`);
    }
  });

  if (
    b.ManagerEmail &&
    !/^\S+@\S+\.\S+$/.test(String(b.ManagerEmail))
  ) {
    errors.push('ManagerEmail is invalid');
  }

  CHILDREN.forEach(({ key }) => {
    if (
      b[key] !== undefined &&
      !Array.isArray(b[key])
    ) {
      errors.push(`${key} must be an array`);
    }
  });

  PHYSICAL_FINANCIAL_KEYS.forEach((key) => {
    if (
      b[key] !== undefined &&
      !Array.isArray(b[key])
    ) {
      errors.push(`${key} must be an array`);
    }
  });

  return errors;
};

// ---------- controller ----------

exports.saveDDUGKY = async (req, res) => {
  const b = req.body;

  if (
    !b ||
    typeof b !== 'object' ||
    Array.isArray(b)
  ) {
    return res.status(400).json({
      success: false,
      error: 'JSON body required',
    });
  }

  const errors = validate(b);

  if (errors.length) {
    return res.status(400).json({
      success: false,
      errors,
    });
  }

  const main = buildMain(b, req);
  const createdBy = main.Created_By;

  let tx;
  let uploadedFiles = [];

  const unmappedFields = [];

  try {
    const pool = await poolPromise;

    // 1. Check database schema before starting transaction.

    const mainColumns = await getTableColumns(
      pool,
      MAIN_TABLE
    );

    ensureTableExists(MAIN_TABLE, mainColumns);

    const mainColumnMap = makeColumnMap(mainColumns);

    // These columns are essential for duplicate protection.
    ensureRequiredColumns(
      MAIN_TABLE,
      mainColumnMap,
      [
        'SNo',
        'Created_By',
        'Created_On',
        'WorkCode',
        'LGD_State_Code',
        'LGD_District_Code',
      ]
    );

    // Load only child tables that have actual payload rows.
    const childSchemas = new Map();

    for (const child of CHILDREN) {
      const rows = b[child.key];

      if (!Array.isArray(rows) || rows.length === 0) {
        continue;
      }

      const columns = await getTableColumns(
        pool,
        child.table
      );

      ensureTableExists(child.table, columns);

      const columnMap = makeColumnMap(columns);

      ensureRequiredColumns(
        child.table,
        columnMap,
        ['DDUGKYSNo']
      );

      childSchemas.set(child.key, columnMap);
    }

    const pfRowsExist = PF_CONFIG.some(
      (config) =>
        Array.isArray(b[config.key]) &&
        b[config.key].length > 0
    );

    let physicalFinancialColumnMap = null;

    if (pfRowsExist) {
      const columns = await getTableColumns(
        pool,
        'DDUGKYPhysicalFinancial'
      );

      ensureTableExists(
        'DDUGKYPhysicalFinancial',
        columns
      );

      physicalFinancialColumnMap =
        makeColumnMap(columns);

      ensureRequiredColumns(
        'DDUGKYPhysicalFinancial',
        physicalFinancialColumnMap,
        [
          'DDUGKYMainSNo',
          'Name',
          'Type',
          'Created_By',
          'Created_On',
        ]
      );
    }

    // 2. Begin one transaction.

    tx = new sql.Transaction(pool);
    await tx.begin();

    // 3. Duplicate check BEFORE photo upload.

    const duplicateReq = new sql.Request(tx);

    duplicateReq.input(
      'UserCode',
      sql.NVarChar(100),
      createdBy
    );

    duplicateReq.input(
      'WorkCode',
      sql.NVarChar(100),
      main.WorkCode
    );

    duplicateReq.input(
      'StateCode',
      sql.Int,
      main.LGD_State_Code
    );

    duplicateReq.input(
      'DistrictCode',
      sql.Int,
      main.LGD_District_Code
    );

    const duplicateResult = await duplicateReq.query(`
      DECLARE @IndiaNow DATETIME2 =
        ${indiaDateSql};

      DECLARE @IndiaStart DATETIME2 =
        CONVERT(DATE, @IndiaNow);

      DECLARE @IndiaEnd DATETIME2 =
        DATEADD(DAY, 1, @IndiaStart);

      SELECT TOP 1 SNo
      FROM dbo.${MAIN_TABLE} WITH (UPDLOCK, HOLDLOCK)
      WHERE Created_By = @UserCode
        AND WorkCode = @WorkCode
        AND LGD_State_Code = @StateCode
        AND LGD_District_Code = @DistrictCode
        AND Created_On >= @IndiaStart
        AND Created_On < @IndiaEnd;
    `);

    if (duplicateResult.recordset.length > 0) {
      await tx.rollback();
      tx = null;

      return res.status(409).json({
        success: false,
        message:
          'You have already submitted data for this WorkCode at this location today.',
        code: 'DUPLICATE_WORK_UPLOAD',
      });
    }

    // 4. Photo handling AFTER duplicate check.

    const hasPhoto1 =
      b.Photo1 !== undefined &&
      b.Photo1 !== null &&
      b.Photo1 !== '';

    const hasPhoto2 =
      b.Photo2 !== undefined &&
      b.Photo2 !== null &&
      b.Photo2 !== '';

    const photo1ColumnExists =
      mainColumnMap.has('photo1');

    const photo2ColumnExists =
      mainColumnMap.has('photo2');

    let photoResult = {
      fields: {},
      savedFiles: [],
    };

    // Do not upload photos if their corresponding DB columns
    // are missing. This avoids creating unreferenced image files.
    const canUploadPhotos =
      (!hasPhoto1 || photo1ColumnExists) &&
      (!hasPhoto2 || photo2ColumnExists);

    if (hasPhoto1 && !photo1ColumnExists) {
      unmappedFields.push(
        'DDUGKYMain.Photo1 (no database column)'
      );
    }

    if (hasPhoto2 && !photo2ColumnExists) {
      unmappedFields.push(
        'DDUGKYMain.Photo2 (no database column)'
      );
    }

    if (
      canUploadPhotos &&
      (hasPhoto1 || hasPhoto2)
    ) {
      photoResult = await savePhotos({
        body: b,
        folder: 'DDUGKY',
      });

      uploadedFiles = photoResult.savedFiles || [];
    }

    Object.assign(main, photoResult.fields || {});

    // 5. Filter main fields against actual database columns.

    const mainData = filterAvailableColumns(
      main,
      mainColumnMap,
      MAIN_TABLE,
      unmappedFields
    );

    // 6. INSERT main record. Never UPDATE.

    const insertMainColumns = Object.keys(mainData);

    const createdOnColumn = mainColumnMap.get('created_on');

    if (!createdOnColumn) {
      throw new Error('DDUGKYMain.Created_On column is missing');
    }

    insertMainColumns.push(createdOnColumn);

    const mainReq = new sql.Request(tx);
    const mainValues = [];

    insertMainColumns.forEach((column, index) => {
      if (column.toLowerCase() === 'created_on') {
        mainValues.push(indiaDateSql);
        return;
      }

      const param = `main${index}`;

      mainReq.input(
        param,
        typeOf(column),
        mainData[column]
      );

      mainValues.push(`@${param}`);
    });

    const mainResult = await mainReq.query(`
      INSERT INTO dbo.${MAIN_TABLE}
      (${insertMainColumns.map((c) => `[${c}]`).join(', ')})
      VALUES (${mainValues.join(', ')});

      SELECT CAST(SCOPE_IDENTITY() AS INT) AS SNo;
    `);

    const mainSNo = mainResult.recordset[0]?.SNo;

    if (!mainSNo) {
      throw new Error(
        'Main record insert failed: SNo not returned'
      );
    }

    // 7. INSERT child records. Never DELETE old records.

    for (const child of CHILDREN) {
      const rows = b[child.key];

      if (
        !Array.isArray(rows) ||
        rows.length === 0
      ) {
        continue;
      }

      await insertRows(
        tx,
        child.table,
        mainSNo,
        createdBy,
        rows,
        child.map,
        childSchemas.get(child.key),
        unmappedFields
      );
    }

    // 8. INSERT PhysicalPerformance, FinancialProgress,
    //    MonitoringParameters. Never DELETE old records.

    for (const config of PF_CONFIG) {
      const rows = b[config.key];

      if (
        !Array.isArray(rows) ||
        rows.length === 0
      ) {
        continue;
      }

      await insertPhysicalFinancialRows(
        tx,
        mainSNo,
        createdBy,
        rows,
        config.type,
        physicalFinancialColumnMap,
        unmappedFields
      );
    }

    // 9. Commit everything together.

    await tx.commit();
    tx = null;

    // DB commit successful: retain uploaded images.
    uploadedFiles = [];

    return res.status(201).json({
      success: true,
      message: 'Saved successfully',
      SNo: mainSNo,
      ...(unmappedFields.length
        ? { unmappedFields }
        : {}),
    });

  } catch (err) {
    // Rollback main + child inserts together.
    try {
      if (tx) {
        await tx.rollback();
      }
    } catch (rollbackError) {
      console.error(
        'DDUGKY rollback failed:',
        rollbackError
      );
    }

    // Delete only files uploaded by this failed request.
    await Promise.all(
      uploadedFiles.map((file) =>
        fs.unlink(file).catch(() => { })
      )
    );

    console.error(
      'saveDDUGKY failed:',
      err
    );

    return sendError(res, err);
  }
};
