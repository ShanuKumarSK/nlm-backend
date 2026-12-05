const { makeSaveHandler } = require('../utils/formSaver');

const beneficiaryMap = {
    BeneficiaryID: 'BeneficiaryID',
    BeneficiaryName: 'BeneficiariesName',
    Gender: 'Gender',
    FYOfSanction: 'SanctionFY',
    CasteCategory: 'Caste',

    HouseSanctionedInNameOf: 'HouseSanctionedName',
    HouseStatusBeforeSelection: 'StatusBeneficiaryHouse',
    HouseStatusBeforeSelectionRemark: 'HouseStatusBeforeSelectionRemark',

    FallsUnderAutomaticExclusionCriteria: 'BeneficiaryFalls',
    FallsUnderAutomaticExclusionCriteriaRemark: 'FallsUnderAutomaticExclusionCriteriaRemark',

    InformedAboutNameInListBy: 'BeneficiaryInformed',
    InformedAboutNameInListByRemark: 'InformedAboutNameInListByRemark',

    TimeTakenForRegistration: 'RegistrationTime',
    AwareOfSchemeEntitlements: 'BeneficiaryFullyAware',
    AwareOfSchemeEntitlementsRemark: 'AwareOfSchemeEntitlementsRemark',

    SensitizedByBlockOfficials: 'BeneficiarySensitized',
    SensitizedByBlockOfficialsRemark: 'SensitizedByBlockOfficialsRemark',

    SupportInDesignOrMaterialSelection: 'ReceiveSupport',
    CorruptionBiasedSelectionComplaint: 'ComplaintCorruption',
    CorruptionBiasedSelectionComplaintRemark: 'CorruptionBiasedSelectionComplaintRemark',

    MoneyDemandedByFunctionary: 'PRIFunctionary',
    MoneyDemandedByFunctionaryRemark: 'MoneyDemandedByFunctionaryRemark',

    TotalAmountSanctioned: 'TotalAmountSanctioned',

    Installment1Date: 'MonthInstallment1',
    Installment1Amount: 'AmountInstallment1',
    Installment2Date: 'MonthInstallment2',
    Installment2Amount: 'AmountInstallment2',
    Installment3Date: 'MonthInstallment3',
    Installment3Amount: 'AmountInstallment3',
    Installment4Date: 'MonthInstallment4',
    Installment4Amount: 'AmountInstallment4',

    DelayInInstallments: 'DelayInstallment',
    DelayInInstallmentsRemark: 'DelayInInstallmentsRemark',

    VBGRAMGPersondaysSanctioned: 'PersondaysWagesSanctioned',
    VBGRAMGPersondaysPaid: 'PersondaysWagesPaid',
    VBGRAMGAmountSanctioned: 'AmountSanctionedMGNREGA',
    VBGRAMGAmountPaid: 'AmountPaidMGNREGA',

    SBMGAssistanceAmount: 'AssistanceSBM',
    OtherStateSchemeAssistanceAmount: 'AssistanceOtherStateScheme',

    AssistanceReceivedBySamePersonAsList: 'PersonWhoeceivedAssistanceAmount',
    AssistanceReceivedBySamePersonAsListRemark: 'AssistanceReceivedBySamePersonAsListRemark',

    InstallmentsCreditedToOwnBankAccount: 'InstallmentsCredited',
    InstallmentsCreditedToOwnBankAccountRemark: 'InstallmentsCreditedToOwnBankAccountRemark',

    HouseStatusAtNLMVisit: 'StatusHouseConstructed',
    HouseStatusAtNLMVisitRemark: 'HouseStatusAtNLMVisitRemark',

    HouseLooksRecentlyConstructed: 'HouseRecentlyConstructed',
    HouseLooksRecentlyConstructedRemark: 'HouseLooksRecentlyConstructedRemark',

    MonthsTakenToCompleteHouse: 'TimeTakenComplete',
    RoomsConstructed: 'NoRoomsConstructed',

    WallMaterial: 'MaterialUsedWall',
    RoofMaterial: 'MaterialUsedRoof',

    WallsPlastered: 'WallsPlastered',
    WallsPlasteredRemark: 'WallsPlasteredRemark',

    TypeOfFlooring: 'TypeFlooring',

    DoorsWindowsInstalled: 'DoorsInstalled',
    DoorsWindowsInstalledRemark: 'DoorsWindowsInstalledRemark',

    PipedWaterSupplyConnection: 'PipedWaterSupply',

    HasSanitaryToilet: 'HavingSanitary',
    HasSanitaryToiletRemark: 'HasSanitaryToiletRemark',

    ToiletFunctional: 'WhetherToiletFunctional',
    ToiletFunctionalRemark: 'ToiletFunctionalRemark',

    ToiletWaterSource: 'SourceWaterToilet',
    ToiletConstructionFunds: 'FundsUsedToilet',

    TotalCostOfConstruction: 'TotalCostConstruction',
    PMAYGAssistanceReceivedSoFar: 'AmountPMAYGAssistance',
    OtherAssistanceReceivedSoFar: 'AmountOtherAssistance',

    OwnFundsInvested: 'AmountOwnFunds',
    InterestFreeBorrowings: 'AmountInterestFree',
    PrivateLendersLoans: 'AmountLoansPrivate',
    BankFILoans: 'AmountLoansBank',
    OutstandingPaymentDue: 'OutstandingPayment',

    OtherSourcesFunds: 'OtherSources',
    OtherSourcesFundsRemark: 'OtherSourcesFundsRemark',

    LPGProvidedThroughPMUY: 'LPGProvided',
    LPGStovePlatformConstructed: 'PlatformConstructedLPG',
    LPGConnectionBeforeOrAfter: 'LPGConnectionBeforeOrAfter',

    ElectricityThroughDDUGJY: 'ElectricityConnectionThroughConvergence',
    ElectricityConnectionBeforeOrAfter: 'ElectricityConnectionProvided',

    OfficialInspectedHouse: 'DistrictLevelOfficial',
    OfficialInspectedHouseRemark: 'OfficialInspectedHouseRemark',
    InspectionStage: 'StageInspection',

    ContractorEngaged: 'ContractorEngaged',
    ContractorEngagedRemark: 'ContractorEngagedRemark',
    ContractorSelectedBy: 'ContractorSelected',

    GrievanceApproachTo: 'BeneficiaryApproach',

    SatisfiedWithHousingAssistance: 'SatisfactionPMAYG',
    LackingInAssistance: 'ThinksLacking',
    LackingInAssistanceRemark: 'LackingInAssistanceRemark',

    ImprovementInQualityOfLife: 'ImprovementInQualityOfLife',
    ImprovementInQualityOfLifeRemark: 'ImprovementInQualityOfLifeRemark',

    FirstInstallmentBefore2023StillIncomplete: 'InstallmentReceived1',
    IncompleteDueToHigherSpecifications: 'DueHigherSpecifications',
    HigherSpecificationType: 'TermsHigher',
    IncompleteDueToInsufficientFunds: 'DueFundsGiven',
    IncompleteDueToFundsDiverted: 'FundsReceivedDiverted',
    IncompleteDueToOtherReasons: 'OtherReasons',

    ParticipatedInSocialAuditMeeting: 'ParticipatedPMAYG',
    ParticipatedInSocialAuditMeetingRemark: 'ParticipatedInSocialAuditMeetingRemark',

    AwareOfSocialAuditPurposeAndProcess: 'AwareOfSocialAuditPurposeAndProcess',

    TrainedMasonsAvailable: 'TrainedMason',

    GovtLandAvailable: 'GovLand',
    GovtLandSizeSqMtr: 'ApproxMea',

    MemberOfSHG: 'MemberOfSHG',
    WasLandlessBeneficiary: 'WasLandlessBeneficiary',
    ReceivedLandFromGovt: 'ReceivedLandFromGovt',
    LandAllottedSqFt: 'LandAllottedSqFt',
    SatisfiedWithLandProcess: 'SatisfiedWithLandProcess',
};

exports.saveVillage = makeSaveHandler({
    mainTable: 'PMAYGVillageMain_MobileAppAnswer',

    lgdKeys: {
        LGD_State_Code: 'LgdStateCode',
        LGD_District_Code: 'LgdDistrictCode',
        LGD_Block_Code: 'LgdBlockCode',
        LGD_Panchayat_Code: 'LgdPanchayatCode',
        LGD_Village_Code: 'LgdVillageCode',
    },

    mainMap: {
        Lattitude: 'Latitude',
        Latitude: 'Latitude',
        Longitude: 'Longitude',

        SchemeImplemented: 'SchemeImplemented',

        // GP overview
        TotalPMAYGBeneficiariesInGP: 'TotalBeneficiaries',
        TotalAwaasPlusApplicantsInGP: 'TotalApplicants',

        // Selection / PWL
        PWLFinalized: 'PWLFinalized',
        PWLFinalizedRemark: 'PWLFinalizedRemark',

        PWLPaintedOnPublicBuildingWall: 'PWLPainted',
        PWLPaintedOnPublicBuildingWallRemark: 'PWLPaintedOnPublicBuildingWallRemark',

        AnnualSelectListPrepared: 'ASLPrepared',
        AnnualSelectListPreparedRemark: 'AnnualSelectListPreparedRemark',

        AnnualSelectListPastedOnPublicBuildingWall: 'ASLPasted',
        AnnualSelectListPastedOnPublicBuildingWallRemark: 'AnnualSelectListPastedOnPublicBuildingWallRemark',

        GrievancesDeletionPriorityReceived: 'AnyGrievancesRelated',
        GrievancesDeletionPriorityReceivedRemark: 'GrievancesDeletionPriorityReceivedRemark',
        GrievancesReceived: 'NoGrievancesReceived',
        GrievancesResolvedByAppellateCommittee: 'NoGrievancesResolved',

        SanctionAsPerPWLSeniority: 'IsSanctionHouses',
        SanctionAsPerPWLSeniorityRemark: 'SanctionAsPerPWLSeniorityRemark',

        GramSabhaResolutionForPWL: 'HasGramSabhaPassed',
        GramSabhaResolutionForPWLRemark: 'GramSabhaResolutionForPWLRemark',
        GramSabhaAttendanceRecordsMaintained: 'AttendanceRecords',

        GPIdentifiedEligibleHouseholdsNotInPWL: 'PanchayatIdentifiedHouseholds',
        GPIdentifiedEligibleHouseholdsNotInPWLRemark: 'GPIdentifiedEligibleHouseholdsNotInPWLRemark',

        GramSabhaResolutionMentionsAdditionalHouseholds: 'GramSabhaResolutionMentionsAdditionalHouseholds',
        GramSabhaResolutionMentionsAdditionalHouseholdsRemark: 'GramSabhaResolutionMentionsAdditionalHouseholdsRemark',

        // Awaas+
        EligibleHouseholdsIdentified: 'NoHouseholds',
        AwaasPlusHouseholdsCaptured: 'NoHouseholdsAwaas',
        AwaasPlusKutchaHouseholds: 'NoHouseholdRoofWall',
        AwaasPlusExclusionCriteriaHouseholds: 'NoHouseholdPossess',

        // Physical progress
        TargetHouses2016To2025: 'TargetHouses2016To2025',
        SanctionedHouses2016To2025: 'SanctionedHouses2016To2025',
        TargetHouses2026_27: 'TargetHouses2026_27',
        SanctionedHouses2026_27: 'SanctionedHouses2026_27',

        // Landless
        IdentifiedLandlessBeneficiariesInPWL: 'NoLandlessBeneficiaries',
        LandlessBeneficiariesProvidedLand: 'NoLandlessBeneficiariesProvided',
        LandlessBeneficiariesSanctionedHouse: 'NoLandlessBeneficiariesSanctioned',

        // Unwilling and incomplete IAY
        UnwillingBeneficiaries: 'NoUnwillingBeneficiaries',
        IncompleteIAYHouses: 'NoIncompleteIAY',
        IncompleteIAYCompletionTimeLimit: 'NoIncompleteTimeLimit',

        // Quality and transparency
        SocialAuditConducted2025_26: 'SocialAudit',
        SocialAuditConducted2025_26Remark: 'SocialAuditConducted2025_26Remark',
        VillagersAwareOfSocialAudit: 'VillagersAwareOfSocialAudit',
        VillagersAwareOfSocialAuditRemark: 'VillagersAwareOfSocialAuditRemark',

        MasonsTrainedInGP: 'NoMasonsTrained',
        MasonsCertifiedInGP: 'NoMasonsCertified',

        TrainedMasonsLinkedToBeneficiaries: 'TrainedCertifiedMasons',
        TrainedMasonsLinkedToBeneficiariesRemark: 'TrainedMasonsLinkedToBeneficiariesRemark',

        BeneficiarySensitizationDone: 'BeneficiariesSensitization',
        BeneficiarySensitizationDoneRemark: 'BeneficiarySensitizationDoneRemark',

        HouseDesignTypologiesProvided: 'BouquetHouse',
        HouseDesignTypologiesProvidedRemark: 'HouseDesignTypologiesProvidedRemark',

        ContractorInvolvementObserved: 'InvolvementContractor',
        ContractorInvolvementObservedRemark: 'ContractorInvolvementObservedRemark',

        // Convergence
        HousesCompleted: 'NoHousesCompleted',
        ConvergenceVBGRAMGMNREGA: 'AssistanceMGNREGA',
        ConvergenceSBMG: 'AssistanceSBM',
        ConvergenceUjjwalaLPG: 'AssistanceUJJWALA',
        ConvergenceSaubhagyaElectricity: 'AssistanceSAUBHAGYA',
        ConvergenceOtherAssistance: 'OtherAssistance',
    },

    children: [
        {
            key: 'BeneficiaryDetails',
            table: 'PMAYGVillageBeneficiary_MobileAppAnswer',
            fk: 'PMAYGSNo',
            map: beneficiaryMap,
            skip: [
                'BeneficiaryNo',
                'BeneficiaryDetailsCount',
            ],
        },
    ],
});