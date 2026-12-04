const { sql, poolPromise } = require('../db');

const MAIN_TABLE = 'DDUGKYMain_MobileAppAnswer';
const KEY_COLS = ['Phase', 'Scheme', 'FinancialYear', 'LGD_State_Code', 'LGD_District_Code', 'CentreName'];
const INT_COLS = ['LGD_State_Code', 'LGD_District_Code'];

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

// Financial year: Apr-Mar (Dec 2026 -> "2026-27")
const currentFY = () => {
  const d = new Date();
  const start = d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
};

const toSeries = (value, count) => {
  const parts = String(value ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  return Array.from({ length: count }, (_, i) => str(parts[i]));
};

const series = (value, n) => {
  const o = {};
  toSeries(value, n).forEach((v, i) => (o[`Series${i + 1}`] = v));
  return o;
};

const typeOf = (c) =>
  INT_COLS.includes(c) ? sql.Int
  : c === 'SaveAsDraft' ? sql.Bit
  : sql.NVarChar(c === 'SchemeImplemented' ? 20 : 100);

// ---------- main table mapping ----------
const buildMain = (b, req) => ({
  Phase: str(b.Phase),
  Scheme: str(b.Scheme),
  FinancialYear: str(b.FinancialYear, 10) || currentFY(),
  LGD_State_Code: toInt(b.LgdStateCode),
  LGD_District_Code: toInt(b.LgdDistrictCode),
  CentreName: str(b.TrainingCentreName),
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
  AdvisoryStateSkillMissionYear: str(b.AdvisoryStateSkillMissionYear),
  AdvisoryStateSkillMissionManager: str(b.AdvisoryStateSkillMissionManager),
  CentralGovernmentTechnical: str(b.CentralGovernmentTechnical),
  NoAdvisoriesIssuedTechnicalYear: str(b.NoAdvisoriesIssuedTechnicalYear),
  NoAdvisoriesIssuedTechnicalManager: str(b.NoAdvisoriesIssuedTechnicalManager),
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
  NoTraineesSatisfiedQuality: str(b.RemarkTraineesSatisfiedQuality),
  TraineesSatisfiedSupport: str(b.TraineesSatisfiedSupport),
  NoTraineesSatisfiedSupport: str(b.RemarkTraineesSatisfiedSupport),
  TraineesConfident: str(b.TraineesConfident),
  NoTraineesConfident: str(b.RemarkTraineesConfident),
  CentreMaintaining: str(b.CentreMaintaining),
  NoCentreMaintaining: str(b.RemarkCentreMaintaining),
  CheckAttendanceTrainers: str(b.CheckAttendanceTrainers),
  IP: str(req.ip),
  Created_By: str(b.UserCode),
  SaveAsDraft: b.SaveAsDraft === true || b.SaveAsDraft === 'true' || b.SaveAsDraft === 1 ? 1 : 0,
});

// ---------- child tables config ----------
const CHILDREN = [
  { key: 'OutsourcedItems', table: 'DDUGKYItem_MobileAppAnswer', map: (r) => ({
      Item: str(r.ItemName), ItemYesNo: str(r.Available), NameAgency: str(r.NameOfAgency) }) },
  { key: 'InfraDetails', table: 'DDUGKYInfrastructure_MobileAppAnswer', map: (r) => ({
      Items: str(r.ItemName), ReportedBy: str(r.ReportedBy),
      VerifiedBy: str(r.VerifiedBy), Discrepancy: str(r.Discrepancy) }) },
  { key: 'AttendanceCheck', table: 'DDUGKYAttendanceCheck_MobileAppAnswer', map: (r) => ({
      AttendanceName: str(r.ItemName), ...series(r.Value, 6) }) },
  { key: 'TrainingQuality', table: 'DDUGKYQualityTraining_MobileAppAnswer', map: (r) => ({
      TrainingName: str(r.ItemName), ...series(r.Value, 5) }) },
  { key: 'PlacementQuality', table: 'DDUGKYQualityPlacement_MobileAppAnswer', map: (r) => ({
      QualityName: str(r.ItemName), ...series(r.Value, 5) }) },
  { key: 'TrainerAttendance', table: 'DDUGKYTrainersAttendance_MobileAppAnswer', map: (r) => ({
      Attendance: str(r.ItemName), ...series(r.Value, 5) }) },
  { key: 'TrainingCentreDetails', table: 'DDUGKYTrainingCentre_MobileAppAnswer', map: (r) => ({
      NameTrade: str(r.NameTrade), NoCandidates: str(r.NoCandidates),
      TrainingScheduled: str(r.TrainingScheduled), NoTrainees: str(r.NoTrainees) }) },
];

// Column/table names is file se aate hain (user input se nahi), isliye safe.
const insertRows = async (tx, table, mainSNo, createdBy, rows, mapRow) => {
  for (const row of rows || []) {
    const data = mapRow(row);
    const cols = ['DDUGKYSNo', ...Object.keys(data), 'Created_By'];
    const request = new sql.Request(tx);
    request.input('DDUGKYSNo', sql.Int, mainSNo);
    request.input('Created_By', sql.NVarChar(100), createdBy);
    Object.entries(data).forEach(([k, v]) => request.input(k, sql.NVarChar(100), v));
    await request.query(
      `INSERT INTO dbo.${table} (${cols.join(', ')}, Created_On)
       VALUES (${cols.map((c) => '@' + c).join(', ')}, GETDATE())`
    );
  }
};

// ---------- error mapper & validation ----------
const sendError = (res, err) => {
  const num = err.number ?? err.originalError?.info?.number;
  const code = err.code;

  let status = 500, message = 'Internal server error';

  if (num === 2627 || num === 2601) { status = 409; message = 'Record already exists'; }
  else if (num === 547) { status = 409; message = 'Related record conflict'; }
  else if (num === 515 || num === 8152 || num === 245 || num === 8114) {
    status = 400; message = 'Invalid or missing data';
  }
  else if (num === 1205) { status = 409; message = 'Conflict, please retry'; }
  else if (code === 'ETIMEOUT' || code === 'ETIMEDOUT') { status = 504; message = 'Database timeout'; }
  else if (['ESOCKET', 'ECONNCLOSED', 'ELOGIN', 'ENOTOPEN', 'ECONNRESET'].includes(code)) {
    status = 503; message = 'Database unavailable';
  }

  const body = { success: false, error: message };
  if (process.env.NODE_ENV !== 'production') body.detail = err.message;
  return res.status(status).json(body);
};

const validate = (b) => {
  const errors = [];
  ['LgdStateCode', 'LgdDistrictCode', 'UserCode', 'TrainingCentreName', 'Phase', 'Scheme'].forEach((k) => {
    if (b[k] === undefined || b[k] === null || String(b[k]).trim() === '') errors.push(`${k} is required`);
  });
  ['LgdStateCode', 'LgdDistrictCode'].forEach((k) => {
    if (b[k] !== undefined && b[k] !== '' && toInt(b[k]) === null) errors.push(`${k} must be a number`);
  });
  if (b.ManagerEmail && !/^\S+@\S+\.\S+$/.test(String(b.ManagerEmail))) errors.push('ManagerEmail is invalid');
  CHILDREN.forEach(({ key }) => {
    if (b[key] !== undefined && !Array.isArray(b[key])) errors.push(`${key} must be an array`);
  });
  return errors;
};

// ---------- controller ----------
exports.saveDDUGKY = async (req, res) => {
  const b = req.body;

  if (!b || typeof b !== 'object' || Array.isArray(b)) {
    return res.status(400).json({ success: false, error: 'JSON body required' });
  }
  const errors = validate(b);
  if (errors.length) return res.status(400).json({ success: false, errors });

  const main = buildMain(b, req);
  const createdBy = main.Created_By;

  let tx;
  try {
    const pool = await poolPromise;
    tx = new sql.Transaction(pool);
    await tx.begin();

    // 1. record pehle se hai?
    const findReq = new sql.Request(tx);
    KEY_COLS.forEach((c) => findReq.input(c, typeOf(c), main[c]));
    const found = await findReq.query(
      `SELECT SNo FROM dbo.${MAIN_TABLE} WITH (UPDLOCK, HOLDLOCK)
       WHERE ${KEY_COLS.map((c) => `${c} = @${c}`).join(' AND ')}`
    );

    const isUpdate = found.recordset.length > 0;
    let mainSNo;

    if (isUpdate) {
      // 2a. UPDATE (key columns aur Created_By ko chhod ke)
      mainSNo = found.recordset[0].SNo;
      const upCols = Object.keys(main).filter((c) => !KEY_COLS.includes(c) && c !== 'Created_By');
      const upReq = new sql.Request(tx);
      upReq.input('SNo', sql.Int, mainSNo);
      upReq.input('Updated_By', sql.NVarChar(100), createdBy);
      upCols.forEach((c) => upReq.input(c, typeOf(c), main[c]));
      await upReq.query(
        `UPDATE dbo.${MAIN_TABLE}
         SET ${upCols.map((c) => `${c} = @${c}`).join(', ')},
             Updated_By = @Updated_By, Updated_On = GETDATE()
         WHERE SNo = @SNo`
      );
    } else {
      // 2b. INSERT
      const cols = Object.keys(main);
      const mainReq = new sql.Request(tx);
      cols.forEach((c) => mainReq.input(c, typeOf(c), main[c]));
      const mainRes = await mainReq.query(
        `INSERT INTO dbo.${MAIN_TABLE} (${cols.join(', ')}, Created_On)
         VALUES (${cols.map((c) => '@' + c).join(', ')}, GETDATE());
         SELECT CAST(SCOPE_IDENTITY() AS INT) AS SNo;`
      );
      mainSNo = mainRes.recordset[0].SNo;
    }

    // 3. child tables: purani rows hata ke naya data daalo
    for (const child of CHILDREN) {
      if (!Array.isArray(b[child.key])) continue; // key nahi aayi to us table ko mat chhedo

      if (isUpdate) {
        await new sql.Request(tx)
          .input('id', sql.Int, mainSNo)
          .query(`DELETE FROM dbo.${child.table} WHERE DDUGKYSNo = @id`);
      }
      await insertRows(tx, child.table, mainSNo, createdBy, b[child.key], child.map);
    }

    await tx.commit();
    res.status(isUpdate ? 200 : 201).json({
      success: true,
      message: isUpdate ? 'Updated successfully' : 'Saved successfully',
      SNo: mainSNo,
    });
  } catch (err) {
    try { if (tx) await tx.rollback(); } catch (_) {}
    console.error('saveDDUGKY failed:', err);
    sendError(res, err);
  }
};