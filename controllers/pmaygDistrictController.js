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
                label: 'Number of trainings conducted',
                columnPrefix: 'Training',
            },
            {
                key: 'PeopleTrained',
                label: 'How many masons trained and certified',
                columnPrefix: 'Training',
            },
            {
                key: 'DetailsMasonsDisplayed',
                label: 'Are details of trained masons publicly displayed or maintained in a registry to facilitate labour support',
                columnPrefix: 'Training',
            },
            {
                key: 'HouseConstructed',
                label: 'How many house constructed for disabled/old aged beneficiaries by trained mason',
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
                label: 'Number of Landless in District',
                columnPrefix: 'Landless',
            },
            {
                key: 'BeneficiariesProvidedLand',
                label: 'Number of beneficiaries provided land',
                columnPrefix: 'Landless',
            },
            {
                key: 'BeneficiariesLandPurchaseAssistance',
                label: 'Number of beneficiaries provided financial assistance for purchase of land',
                columnPrefix: 'Landless',
            },
            {
                key: 'HouseConstLandAllot',
                label: 'After land allotment house constructed under PMAY-G',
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
                label: 'Number of PMAY-G beneficiaries provided with functional toilets',
                columnPrefix: 'Convergence',
            },
            {
                key: 'BeneficiariesElectricityConnection',
                label: 'Number of beneficiaries provided electricity connection',
                columnPrefix: 'Convergence',
            },
            {
                key: 'BeneficiariesLPGConnection',
                label: 'Number of beneficiaries provided LPG connection',
                columnPrefix: 'Convergence',
            },
            {
                key: 'BeneficiariesWaterConnection',
                label: 'Number of beneficiaries provided water connection',
                columnPrefix: 'Convergence',
            },
            {
                key: 'BeneficiariesConnectedWithSHG',
                label: 'Are PMAY-G beneficiaries linked with SHGs?',
                columnPrefix: 'Convergence',
            },
            {
                key: 'BeneficiariesVBGRAMGMNREGAWages',
                label: 'Number of beneficiaries who received VB-G RAM G / MNREGA wages',
                columnPrefix: 'Convergence',
            },
            {
                key: 'RampsProvidedDivyangjan',
                label: 'Are ramps provided in PMAY-G house for Divyangjan beneficiaries? Is any additional financial assistance provided for their construction?',
                columnPrefix: 'Convergence',
            },
        ],
        'Convergence'
    );

exports.saveDistrict = makeSaveHandler({
    mainTable: 'PMAYGMain',
    imageFolder: 'PMAYG',

    lgdKeys: {
        LGD_State_Code: 'LgdStateCode',
        LGD_District_Code: 'LgdDistrictCode',
    },

    mainMap: {
        // Location
        Lattitude: 'Latitude',
        Latitude: 'Latitude',
        Longitude: 'Longitude',

        IPAdress: 'IP',

        // Scheme
        SchemeImplemented: 'SchemeImplemented',

        // Work details
        WorkCode: 'WorkCode',
        WorkName: 'WorkName',

        // Physical progress
        TargetHouses2016To2025: 'TargetHouses2016To2025',
        SanctionedHouses2016To2025: 'SanctionedHouses2016To2025',
        TargetHouses2026_27: 'TargetHouses2026_27',
        SanctionedHouses2026_27: 'SanctionedHouses2026_27',
        CompletedHouses2016To2025: 'CompletedHouses2016To2025',
        CompletedHouses2026_27: 'CompletedHouses2026_27',

        // State top-up assistance
        AssistanceStateTopup: 'AssistanceStateTopup',

        // Financial assistance
        TotalAssistancePerUnit: 'TotalAssistancePerUnit',
        AssistanceCashPerUnit: 'AssistanceCashPerUnit',
        TotalAssistanceAmount: 'TotalAssistanceAmount',
        MaterialTotalValue: 'MaterialTotalValue',

        // Quality and transparency
        DemoHousesCount: 'DemoHousesCount',
        SocialAuditGPCount: 'SocialAuditGPCount',
        AreaOfficerAppUsed: 'AreaOfficer',
        MasonsTrained: 'MasonTrained',
        MasonsCertified: 'MasonCertified',
        BeneficiarySensitizationDone: 'BeneficiarySensitization',
        AuditHappenedTill2024: 'AuditHappened',

        // Grievances
        GrievancesReceived: 'GrievanceReceived',
        GrievancesResolved: 'GrievanceResolve',
        NatureGrievance: 'NatureGrievance',
        AverageTimeGrievance: 'AverageTimeGrievanc',
        HelplineSetUp: 'HelplineNumber',
        OmbudspersonServiceUtilized: 'ServiceOmbudsperson',

        // PMU
        PMUSetUp: 'PMUState',
        PMUMembersAvailable: 'PMUMember',
        DistrictPMUPostsVacant: 'PMUPost',
        BlockPMUPostsVacant: 'NoPostsPMU',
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
            table: 'PMAYGAssistanceMaterial',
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
            table: 'PMAYGAssistanceProvided',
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
            table: 'PMAYGStatusUtilization',
            fk: 'PMAYGSNo',
            build: buildStatusRows,
            consumes: YEARS.flatMap((year) => [
                `AdminFundAllocated${year}`,
                `AdminFundUtilized${year}`,
            ]),
        },
        {
            key: 'TrainingDetails',
            table: 'PMAYGTraining',
            fk: 'PMAYGSNo',
            build: buildTrainingRows,
            consumes: YEARS.flatMap((year) => [
                `TrainingsConducted${year}`,
                `PeopleTrained${year}`,
                `DetailsMasonsDisplayed${year}`,
                `HouseConstructed${year}`,
            ]),
        },
        {
            key: 'LandlessDetails',
            table: 'PMAYGLandless',
            fk: 'PMAYGSNo',
            build: buildLandlessRows,
            consumes: YEARS.flatMap((year) => [
                `LandlessInDistrict${year}`,
                `BeneficiariesProvidedLand${year}`,
                `BeneficiariesLandPurchaseAssistance${year}`,
                `HouseConstLandAllot${year}`,
            ]),
        },
        {
            key: 'ConvergenceDetails',
            table: 'PMAYGConvergence',
            fk: 'PMAYGSNo',
            build: buildConvergenceRows,
            consumes: YEARS.flatMap((year) => [
                `BeneficiariesToiletProvided${year}`,
                `BeneficiariesElectricityConnection${year}`,
                `BeneficiariesLPGConnection${year}`,
                `BeneficiariesWaterConnection${year}`,
                `BeneficiariesConnectedWithSHG${year}`,
                `BeneficiariesVBGRAMGMNREGAWages${year}`,
                `RampsProvidedDivyangjan${year}`,
            ]),
        },
    ],
});