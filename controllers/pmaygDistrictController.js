const { makeSaveHandler } = require('../utils/formSaver');

const YEARS = [
    '2020_21',
    '2021_22',
    '2022_23',
    '2023_24',
    '2024_25',
    '2025_26',
];

const hasAny = (body, keys) =>
    keys.some((key) => body[key] !== undefined);

const buildYearRows = (body, definitions, columnPrefix) => {
    const rows = [];

    for (const definition of definitions) {
        const row = { [columnPrefix]: definition.label };
        let hasData = false;

        for (const year of YEARS) {
            const sourceKey = `${definition.key}${year}`;

            if (body[sourceKey] !== undefined) {
                row[`${definition.columnPrefix}${year.slice(2)}`] =
                    body[sourceKey];
                hasData = true;
            }
        }

        if (hasData) rows.push(row);
    }

    return rows.length ? rows : null;
};

const buildAssistanceRows = (body) => {
    const definitions = [
        ['AssistanceUnderPMAYG', 'PMAY-G'],
        ['AssistanceUnderVBGRAMG', 'VB-G RAM G'],
        ['AssistanceUnderSBMG', 'SBM-G'],
        ['AssistanceUnderOtherStateScheme', 'Other State Scheme'],
    ];

    const rows = definitions
        .filter(([key]) => body[key] !== undefined)
        .map(([key, scheme]) => ({
            Scheme: scheme,
            Amount: body[key],
        }));

    return rows.length ? rows : null;
};

const buildStatusRows = (body) =>
    buildYearRows(
        body,
        [
            {
                key: 'AdminFundAllocated',
                label: 'Admin fund allocated',
                columnPrefix: 'Utilization',
            },
            {
                key: 'AdminFundUtilized',
                label: 'Admin fund utilized',
                columnPrefix: 'Utilization',
            },
        ],
        'UtilizationStatus'
    );

const buildTrainingRows = (body) =>
    buildYearRows(
        body,
        [
            {
                key: 'TrainingsConducted',
                label: 'Number of training conducted',
                columnPrefix: 'Training',
            },
            {
                key: 'PeopleTrained',
                label: 'Number of people trained',
                columnPrefix: 'Training',
            },
        ],
        'Training'
    );

const buildLandlessRows = (body) =>
    buildYearRows(
        body,
        [
            {
                key: 'LandlessInDistrict',
                label: 'Number of landless in District',
                columnPrefix: 'Landless',
            },
            {
                key: 'BeneficiariesProvidedLand',
                label: 'Number of beneficiaries provided land',
                columnPrefix: 'Landless',
            },
            {
                key: 'BeneficiariesLandPurchaseAssistance',
                label: 'Beneficiaries provided financial assistance for purchase of land',
                columnPrefix: 'Landless',
            },
        ],
        'Landless'
    );

const buildConvergenceRows = (body) =>
    buildYearRows(
        body,
        [
            {
                key: 'BeneficiariesToiletProvided',
                label: 'Beneficiaries provided toilet',
                columnPrefix: 'Convergence',
            },
            {
                key: 'BeneficiariesElectricityConnection',
                label: 'Beneficiaries provided electricity connection',
                columnPrefix: 'Convergence',
            },
            {
                key: 'BeneficiariesLPGConnection',
                label: 'Beneficiaries provided LPG connection',
                columnPrefix: 'Convergence',
            },
            {
                key: 'BeneficiariesWaterConnection',
                label: 'Beneficiaries provided water connection',
                columnPrefix: 'Convergence',
            },
            {
                key: 'BeneficiariesConnectedWithSHG',
                label: 'Beneficiaries connected with SHG',
                columnPrefix: 'Convergence',
            },
            {
                key: 'BeneficiariesVBGRAMGMNREGAWages',
                label: 'Beneficiaries who received VB-G RAM G / MGNREGA wages',
                columnPrefix: 'Convergence',
            },
        ],
        'Convergence'
    );

exports.saveDistrict = makeSaveHandler({
    mainTable: 'PMAYGMain_MobileAppAnswer',

    lgdKeys: {
        LGD_State_Code: 'LgdStateCode',
        LGD_District_Code: 'LgdDistrictCode',
    },

    mainMap: {
        // Location
        Lattitude: 'Latitude',
        Latitude: 'Latitude',
        Longitude: 'Longitude',

        // Scheme
        SchemeImplemented: 'SchemeImplemented',

        // Physical progress
        TargetHouses2016To2025: 'TargetHouses2016To2025',
        SanctionedHouses2016To2025: 'SanctionedHouses2016To2025',
        TargetHouses2026_27: 'TargetHouses2026_27',
        SanctionedHouses2026_27: 'SanctionedHouses2026_27',

        // Financial assistance
        TotalAssistancePerUnit: 'TotalAssistancePerUnit',
        AssistanceCashPerUnit: 'AssistanceCashPerUnit',
        TotalAssistanceAmount: 'TotalAssistanceAmount',
        MaterialTotalValue: 'MaterialTotalValue',

        // Quality and transparency
        DemoHousesCount: 'DemoHousesCount',
        SocialAuditGPCount: 'SocialAuditGPCount',
        AreaOfficerAppUsed: 'AreaOfficer',
        MasonsTrained: 'MasonsTrained',
        MasonsCertified: 'MasonsCertified',
        BeneficiarySensitizationDone: 'BeneficiarySensitization',
        AuditHappenedTill2024: 'AuditHappened',

        // Grievances
        GrievancesReceived: 'GrievanceReceived',
        GrievancesResolved: 'GrievancesResolved',
        HelplineSetUp: 'HelplineNumber',
        OmbudspersonServiceUtilized: 'ServiceOmbudsperson',

        // PMU
        PMUSetUp: 'PMUState',
        PMUMembersAvailable: 'PMUMembersAvailable',
        DistrictPMUPostsVacant: 'DistrictPMUPostsVacant',
        BlockPMUPostsVacant: 'BlockPMUPostsVacant',
        PMUSetUpRemark: 'NoPMUState',

        // IEC
        IECPrintMedia: 'PrintMedia',
        IECSocialMedia: 'SocialMedia',
        IECAudioVisualMedia: 'AudioMedia',
        IECRegionalFolkMedia: 'RegionalMedia',
        IECAnyOtherMode: 'AnyOtherMode',
    },

    children: [
        {
            key: 'MaterialDetails',
            table: 'PMAYGAssistanceMaterial_MobileAppAnswer',
            fk: 'PMAYGSNo',
            map: {
                MaterialItemName: 'Item',
                MaterialQuantity: 'Quantity',
                MaterialItemValue: 'TotalValue',
            },
            skip: ['MaterialItemNo', 'MaterialDetailsCount'],
        },
        {
            key: 'AssistanceProvided',
            table: 'PMAYGAssistanceProvided_MobileAppAnswer',
            fk: 'PMAYGSNo',
            build: buildAssistanceRows,
            consumes: [
                'AssistanceUnderPMAYG',
                'AssistanceUnderVBGRAMG',
                'AssistanceUnderSBMG',
                'AssistanceUnderOtherStateScheme',
            ],
        },
        {
            key: 'StatusUtilization',
            table: 'PMAYGStatusUtilization_MobileAppAnswer',
            fk: 'PMAYGSNo',
            build: buildStatusRows,
            consumes: YEARS.flatMap((year) => [
                `AdminFundAllocated${year}`,
                `AdminFundUtilized${year}`,
            ]),
        },
        {
            key: 'TrainingDetails',
            table: 'PMAYGTraining_MobileAppAnswer',
            fk: 'PMAYGSNo',
            build: buildTrainingRows,
            consumes: YEARS.flatMap((year) => [
                `TrainingsConducted${year}`,
                `PeopleTrained${year}`,
            ]),
        },
        {
            key: 'LandlessDetails',
            table: 'PMAYGLandless_MobileAppAnswer',
            fk: 'PMAYGSNo',
            build: buildLandlessRows,
            consumes: YEARS.flatMap((year) => [
                `LandlessInDistrict${year}`,
                `BeneficiariesProvidedLand${year}`,
                `BeneficiariesLandPurchaseAssistance${year}`,
            ]),
        },
        {
            key: 'ConvergenceDetails',
            table: 'PMAYGConvergence_MobileAppAnswer',
            fk: 'PMAYGSNo',
            build: buildConvergenceRows,
            consumes: YEARS.flatMap((year) => [
                `BeneficiariesToiletProvided${year}`,
                `BeneficiariesElectricityConnection${year}`,
                `BeneficiariesLPGConnection${year}`,
                `BeneficiariesWaterConnection${year}`,
                `BeneficiariesConnectedWithSHG${year}`,
                `BeneficiariesVBGRAMGMNREGAWages${year}`,
            ]),
        },
    ],
});