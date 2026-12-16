
const { makeSaveHandler } = require('../utils/formSaver');

/**
 * Actual payload: BeneficiaryDetails[]
 * Original table: dbo.PMAYGVillageBeneficiary
 */
const beneficiaryMap = {
    txtBeneficiariesId: 'BeneficiariesId',
    txtBeneficiariesName: 'BeneficiariesName',
    ddlGender: 'Gender',
    ddlFYSanction: 'SanctionFY',
    ddlCasteCategory: 'Caste',

    ddlHouseSanctioned: 'HouseSanctionedName',
    ddlBeneficiaryStatus: 'StatusBeneficiaryHouse',
    txtPuccaHouse: 'PuccaHouse',

    rblBeneficiaryFalls: 'BeneficiaryFalls',
    txtYesBeneficiaryFalls: 'YesBeneficiaryFalls',

    ddlBeneficiaryInformed: 'BeneficiaryInformed',
    txtBenficiaryOthers: 'BenficiaryOthers',

    ddlRegistration: 'RegistrationTime',
    rblSchemeEntitlements: 'BeneficiaryFullyAware',

    rblBeneficiarySensitized: 'BeneficiarySensitized',
    txtNoBeneficiarySensitized: 'NoBeneficiarySensitized',

    rblSelectingDesign: 'ReceiveSupport',
    rblComplaint: 'ComplaintCorruption',

    rblPRIFunctionary: 'PRIFunctionary',
    txtYesPRIFunctionary: 'YesPRIFunctionary',

    txtAmountSanctioned: 'TotalAmountSanctioned',

    txt1stInstallment: 'MonthInstallment1',
    txtAmount1stInstallment: 'AmountInstallment1',
    txt2stInstallment: 'MonthInstallment2',
    txtAmount2stInstallment: 'AmountInstallment2',
    txt3rdInstallment: 'MonthInstallment3',
    txtAmount3rdInstallment: 'AmountInstallment3',
    txt4thInstallment: 'MonthInstallment4',
    txtAmount4thInstallment: 'AmountInstallment4',

    ddlInstallmentDelay: 'DelayInstallment',
    txtYesInstallmentDelay: 'YesInstallmentDelay',

    txtNoPersondaysSanctioned: 'PersondaysWagesSanctioned',
    txtNoPersondaysPaid: 'PersondaysWagesPaid',
    txtAmountSanctionedMGNREGA: 'AmountSanctionedMGNREGA',
    txtAmountPaid: 'AmountPaidMGNREGA',

    txtAssistanceSBMG: 'AssistanceSBM',
    txtAssistanceStateScheme: 'AssistanceOtherStateScheme',

    rblReceivedAssistanceAmount: 'PersonWhoeceivedAssistanceAmount',
    txtNoReceivedAssistanceAmount: 'NoReceivedAssistanceAmount',

    rblInstallmentsCredited: 'InstallmentsCredited',
    txtNoInstallmentsCredited: 'NoInstallmentsCredited',

    ddlHouseConstructedStatus: 'StatusHouseConstructed',
    txtNoHouseConstructedStatus: 'NoHouseConstructedStatus',

    rblRecentlyConstructedHouse: 'HouseRecentlyConstructed',
    txtNoRecentlyConstructedHouse: 'NoRecentlyConstructedHouse',

    txtTimeTaken: 'TimeTakenComplete',
    txtNoRoomsConstructed: 'NoRoomsConstructed',

    ddlMaterialUsedWall: 'MaterialUsedWall',
    ddlMaterialUsedRoof: 'MaterialUsedRoof',

    rblWallsPlastered: 'WallsPlastered',
    txtNoWallsPlastered: 'NoWallsPlastered',

    ddlFlooringType: 'TypeFlooring',
    rblWindowsInstalled: 'DoorsInstalled',
    rblWaterSupplyConnection: 'PipedWaterSupply',

    rblSanitaryToilet: 'HavingSanitary',
    txtNoSanitaryToilet: 'NoSanitaryToilet',

    rblToiletFunctionalCondition: 'WhetherToiletFunctional',
    ddlWaterSourceToilet: 'SourceWaterToilet',
    ddlFundsUsedToilet: 'FundsUsedToilet',

    txtTotalCostConstruction: 'TotalCostConstruction',
    txtPMAYGAmount: 'AmountPMAYGAssistance',
    txtOtherAmount: 'AmountOtherAssistance',
    txtOwnAmount: 'AmountOwnFunds',

    txtIntrestAmount: 'AmountInterestFree',
    txtPrivateIntrestLoanAmount: 'AmountLoansPrivate',
    txtBankIntrestLoanAmount: 'AmountLoansBank',

    txtOutstandingPayment: 'OutstandingPayment',
    txtOtherSourcesFunds: 'OtherSources',

    rblLPGProvidedPMUY: 'LPGProvided',
    rblLPGPlatformConstructed: 'PlatformConstructedLPG',
    rblLPGConnectionProvided: 'LPGConnectionProvided',

    rblElectricityConnectionDDUGJY: 'ElectricityConnectionThroughConvergence',
    rblElectricityConnectionAfterConstruction: 'ElectricityConnectionProvided',

    rblWhetherBlockOfficial: 'DistrictLevelOfficial',
    txtNoWhetherBlockOfficial: 'NoWhetherBlockOfficial',

    rblInspectionCarriedOut: 'StageInspection',

    rblContractorEngaged: 'ContractorEngaged',
    ddlContractorSelected: 'ContractorSelected',

    ddlBeneficiaryApproach: 'BeneficiaryApproach',
    ddlSatisfactionPMAYG: 'SatisfactionPMAYG',
    cblNotSatisfied: 'ThinksLacking',

    rbl1stInstallmentReceived: 'InstallmentReceived1',
    rblHigherSpecifications: 'DueHigherSpecifications',
    cblHihherTerms: 'TermsHigher',

    rblPMAYGNotSufficient: 'DueFundsGiven',
    rblFundsReceived: 'FundsReceivedDiverted',
    rblOtherReasons: 'OtherReasons',

    ddlSocialAuditMeeting: 'ParticipatedPMAYG',
    rblTrainedMason: 'TrainedMason',

    rblGovtLandAvailable: 'GovLand',
    txtApproximateMasurement: 'ApproxMea',

    // Additional payload fields already present in live DB
    ddlBeneficiaryPurpose: 'BeneficiaryPurpose',
    rblSHGGroup: 'SHGGroup',
    rblLandlessBeneficiaries: 'LandlessBeneficiaries',
    rblReceiveLand: 'ReceiveLand',
    txtLandAllotted: 'LandAllotted',
    ddlSatisfiedLand: 'SatisfiedLand',
    ddlHouseImproved: 'HouseImproved',
    txtHouseImproved: 'HouseImprovedNo',

    // New PMAY-G beneficiary fields
    txtToiletBeneficiaries: 'ToiletBeneficiaries',
    rblBeneficiariesLinkedSHG: 'BeneficiariesLinkedSHG',
    txtVBGRAMGMNREGAWages: 'VBGRAMGMNREGAWages',
    rblRampProvidedDivyangjan: 'RampProvidedDivyangjan',
    txtAdditionalFinancialAssistanceRamp: 'AdditionalFinancialAssistanceRamp',

    txtNoWindowsInstalled: 'NoDoorsInstalled',
    txtNoToiletFunctionalCondition: 'NoToiletFunctional',
    txtNoSocialAuditMeeting: 'NoParticipatedPMAYG',
};

exports.saveVillage = makeSaveHandler({
    // Original live table
    mainTable: 'PMAYGVillageMain',
    imageFolder: 'PMAYG',

    lgdKeys: {
        LGD_State_Code: 'LgdStateCode',
        LGD_District_Code: 'LgdDistrictCode',
        LGD_Block_Code: 'LgdBlockCode',
        LGD_Panchayat_Code: 'LgdPanchayatCode',
        LGD_Village_Code: 'LgdVillageCode',
    },

    mainMap: {
        // Location
        Lattitude: 'Latitude',
        Latitude: 'Latitude',
        Longitude: 'Longitude',

        // Scheme
        SchemeImplemented: 'SchemeImplemented',
        rblSchemeImplemented: 'rblSchemeImplemented',

        // Work details
        WorkCode: 'WorkCode',
        WorkName: 'WorkName',

        // GP overview
        txtTotalBeneficiaries: 'TotalBeneficiaries',
        txtTotalApplicants: 'TotalApplicants',

        // SECC / PWL
        rblSECCVerified: 'SECCVerified',
        txtNoSECCVerified: 'NoSECCVerified',

        rblPWLFinalized: 'PWLFinalized',
        txtNoPWLFinalized: 'NoPWLFinalized',

        rblPWLPainted: 'PWLPainted',
        txtNoPWLPainted: 'NoPWLPainted',

        // Annual selection list
        rblASLPrepared: 'ASLPrepared',
        txtNoASLPrepared: 'NoASLPrepared',

        rblASLPasted: 'ASLPasted',
        txtNoASLPasted: 'NoASLPasted',

        // Grievances
        rblAnyGrievancesRelated: 'AnyGrievancesRelated',
        txtNoGrievancesReceived: 'NoGrievancesReceived',
        txtNoGrievancesResolved: 'NoGrievancesResolved',

        // Sanction / Gram Sabha
        rblIsSanctionHouses: 'IsSanctionHouses',
        txtNoIsSanctionHouses: 'NoIsSanctionHouses',

        rblHasGramSabhaPassed: 'HasGramSabhaPassed',
        txtNoHasGramSabhaPassed: 'NoHasGramSabhaPassed',

        rblAttendanceRecords: 'AttendanceRecords',

        rblPanchayatIdentifiedHouseholds: 'PanchayatIdentifiedHouseholds',
        txtNoHouseholds: 'NoHouseholds',

        rblGramSabhaResolution: 'GramSabhaResolution',
        txtNoGramSabhaResolution: 'NoGramSabhaResolution',

        // Awaas Plus
        txtNoHouseholdsAwaas: 'NoHouseholdsAwaas',
        txtNoHouseholdRoofWall: 'NoHouseholdRoofWall',
        txtNoHouseholdPossess: 'NoHouseholdPossess',

        // Physical progress
        txtYear16_17: 'Year16_17',
        txtTarget16_17: 'Target16_17',
        txtSanctioned16_17: 'Sanctioned16_17',

        txtYear23_24: 'Year23_24',
        txtTarget23_24: 'Target23_24',
        txtSanctioned23_24: 'Sanctioned23_24',

        // Landless beneficiaries
        txtNoLandlessBeneficiaries: 'NoLandlessBeneficiaries',
        txtNoLandlessBeneficiariesProvided: 'NoLandlessBeneficiariesProvided',
        txtNoLandlessBeneficiariesSanctioned: 'NoLandlessBeneficiariesSanctioned',

        // Unwilling / incomplete houses
        txtNoUnwillingBeneficiaries: 'NoUnwillingBeneficiaries',
        txtNoIncompleteIAY: 'NoIncompleteIAY',
        txtNoIncompleteTimeLimit: 'NoIncompleteTimeLimit',

        // Social audit
        rblSocialAudit: 'SocialAudit',
        txtNoSocialAudit: 'NoSocialAudit',

        // Masons
        txtNoMasonsTrained: 'NoMasonsTrained',
        txtNoMasonsCertified: 'NoMasonsCertified',
        rblTrainedCertifiedMasons: 'TrainedCertifiedMasons',
        txtNoTrainedCertifiedMasons: 'NoTrainedCertifiedMasons',

        // Beneficiary sensitization
        rblBeneficiariesSensitization: 'BeneficiariesSensitization',
        txtNoBeneficiariesSensitization: 'NoBeneficiariesSensitization',

        // House design
        rblBouquetHouse: 'BouquetHouse',
        txtNoBouquetHouse: 'NoBouquetHouse',

        // Contractor
        rblInvolvementContractor: 'InvolvementContractor',
        txtYesInvolvementContractor: 'YesInvolvementContractor',

        // Convergence
        txtNoHousesCompleted: 'NoHousesCompleted',
        txtAssistanceMGNREGA: 'AssistanceMGNREGA',
        txtAssistanceSBM: 'AssistanceSBM',
        txtAssistanceUJJWALA: 'AssistanceUJJWALA',
        txtAssistanceSAUBHAGYA: 'AssistanceSAUBHAGYA',
        txtOtherAssistance: 'OtherAssistance',
        IPAdress: 'IP',

    },

    children: [
        {
            key: 'BeneficiaryDetails',
            table: 'PMAYGVillageBeneficiary',
            fk: 'PMAYGSNo',
            map: beneficiaryMap,
            skip: [
                'BeneficiaryNo',
                'BeneficiaryDetailsCount',
            ],
        },
    ],
});
