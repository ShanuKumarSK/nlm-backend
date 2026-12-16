
const { makeSaveHandler } = require('../utils/formSaver');

const mainMap = {
    // Location
    Lattitude: 'Latitude',
    Longitude: 'Longitude',

    // Scheme
    SchemeImplemented: 'SchemeImplemented',
    rblSchemeImplemented: 'rblSchemeImplemented',

    // Work details
    WorkCode: 'WorkCode',
    WorkName: 'WorkName',

    // SHG details
    txtNewSHGs: 'NewSHGs',
    txtPreNRLMSHGs: 'PreNRLMSHGs',
    txtTotalSHGs: 'TotalSHGs',

    // Target households
    txtTargetHouseholdsSC: 'TargetHouseholdsSC',
    txtTargetHouseholdsST: 'TargetHouseholdsST',
    txtTargetHouseholdsOther: 'TargetHouseholdsOther',
    txtTargetHouseholdsTotal: 'TargetHouseholdsTotal',

    // Mobilized households
    txtHouseholdsMobilizedSC: 'HouseholdsMobilizedSC',
    txtHouseholdsMobilizedST: 'HouseholdsMobilizedST',
    txtHouseholdsMobilizedOther: 'HouseholdsMobilizedOther',
    txtHouseholdsMobilizedTotal: 'HouseholdsMobilizedTotal',

    // Community and SHG
    txtNoCommunity: 'NoCommunity',
    txtSHGsFollowing: 'SHGsFollowing',
    txtSHGsLeadership: 'SHGsLeadership',
    txtSHGsBankAccounts: 'SHGsBankAccounts',
    txtSHGsTrained: 'SHGsTrained',
    txtSHGsProvided: 'SHGsProvided',
    txtSHGsReceived: 'SHGsReceived',
    txtSHGsEligible: 'SHGsEligible',

    // Funds and loans
    txtRevolvingFund: 'RevolvingFund',
    txtCommunityInvestment: 'CommunityInvestment',
    txtReceivedCommunity: 'ReceivedCommunity',
    txtOutstandingLoan: 'OutstandingLoan',
    rblStatusBook: 'StatusBook',
    txtNoStatusBook: 'NoStatusBook',
    rblBookAccounts: 'BookAccounts',
    txtNoBookAccounts: 'NoBookAccounts',
    txtBankLoan: 'BankLoan',
    txtCurrentBankLoan: 'CurrentBankLoan',
    txtRepayingBankLoan: 'RepayingBankLoan',
    txtDefaultedBankLoan: 'DefaultedBankLoan',

    // VO details
    rblNoVOFormedVillage: 'NoVOFormedVillage',
    txtVOName: 'VOName',
    txtVOFormationDate: 'VOFormationDate',
    txtVOSHGNo: 'VOSHGNo',
    txtVOTargetHouseholds: 'VOTargetHouseholds',
    txtVOHouseholdsMobilized: 'VOHouseholdsMobilized',
    txtSHGMemberPMJDY: 'SHGMemberPMJDY',
    rblVOOpenedBankAccount: 'VOOpenedBankAccount',
    txtNoVOOpenedBankAccount: 'NoVOOpenedBankAccount',
    rblVOReceivedStartupFund: 'VOReceivedStartupFund',
    rblVOVulnerabilityReductionFund: 'VOVulnerabilityReductionFund',
    txtVOBankBalance: 'VOBankBalance',
    txtTotalCIFProvided: 'TotalCIFProvided',

    // VO records and books
    rblStatusBookAccounts: 'StatusBookAccounts',
    rblBookAccountsUpdated: 'BookAccountsUpdated',
    txtVOSHGMembers: 'VOSHGMembers',
    txtVOOBsECMembers: 'VOOBsECMembers',

    // Committee and village coverage
    rblCommitteeformed: 'Committeeformed',
    rblCommitteetaking: 'Committeetaking',
    rblMoMSAC: 'MoMSAC',
    rblVillageCovered: 'VillageCovered',
    txtHouseholdsCovered: 'HouseholdsCovered',
    txtMahilaKisanCovered: 'MahilaKisanCovered',
    rblCustomHiringCentre: 'CustomHiringCentre',
    txtMahilaKisanHouseholds: 'MahilaKisanHouseholds',

    // Livelihood activities
    txtlivelihoodsCRP: 'livelihoodsCRP',
    txtAgriNutriGardens: 'AgriNutriGardens',
    txtSHGMembers: 'SHGMembers',
    txtSHGMembersSupported: 'SHGMembersSupported',
    rblVillageCoveredMKSP: 'VillageCoveredMKSP',
    txtHouseholdsCoveredNRLM: 'HouseholdsCoveredNRLM',
    txtVOMahilaKishanAEP: 'VOMahilaKishanAEP',
    rblVOCustomHiringCentre: 'VOCustomHiringCentre',
    txtLivelihoodsCRPs: 'LivelihoodsCRPs',
    txtHouseholdsAgriNutri: 'HouseholdsAgriNutri',
    rblVillageCoveredSVEP: 'VillageCoveredSVEP',
    txtNonFarmLivelihoodActivities: 'NonFarmLivelihoodActivities',
    txtEnterprisesSupportedSVEP: 'EnterprisesSupportedSVEP',
    txtEnterprisesSupportedNonSVEP: 'EnterprisesSupportedNonSVEP',
    txtEnterprisesProvidedLoan: 'EnterprisesProvidedLoan',

    // CIF and committee details
    txtCEFAmount: 'CEFAmount',
    txtSHGProvidedCIF: 'SHGProvidedCIF',
    txtSHGRepayingCIF: 'SHGRepayingCIF',
    txtECMeetings: 'ECMeetings',
    txtVOSubCommittees: 'VOSubCommittees',
    txtSubCommitteesReceivedTraining: 'SubCommitteesReceivedTraining',

    // VPRP
    rblVOPreparedVPRP: 'VOPreparedVPRP',
    txtNoVOPreparedVPRP: 'NoVOPreparedVPRP',

    // SHG enterprise and insurance
    txtSHGMembersEnterprises: 'SHGMembersEnterprises',
    txtSHGMembersSupportedCCL: 'SHGMembersSupportedCCL',
    txtSHGMembersAvailed: 'SHGMembersAvailed',
    txtSHGMembersCoveredPMJJBY: 'SHGMembersCoveredPMJJBY',
    txtSHGMembersCoveredPMSBY: 'SHGMembersCoveredPMSBY',

    // New livelihood and CIF fields
    rblVOReceivedCIF: 'VOReceivedCIF',
    txtNoVOReceivedCIF: 'NoVOReceivedCIF',
    txtTotalCIFProvided: 'VOReceivedCIFAmount',
    txtSocialActivities: 'SocialActivities',
    txtFarmLivelihoodInterventions: 'FarmLivelihoodInterventions',
    txtGoatery: 'Goatery',
    txtFisheries: 'Fisheries',
    txtPoultry: 'Poultry',
    txtHorticulture: 'Horticulture',
    txtSustainableAgriculturePractices: 'SustainableAgriculturePractices',
    txtProducerGroups: 'ProducerGroups',
    txtIntegratedFarmingCluster: 'IntegratedFarmingCluster',
    txtLivestockDevelopment: 'LivestockDevelopment',
    txtDairy: 'Dairy',
    txtIrrigationSupport: 'IrrigationSupport',
    txtVermicomposting: 'Vermicomposting',
    txtAgricultureAlliedLivelihoods: 'AgricultureAlliedLivelihoods',
    txtKitchenGardenNutriGarden: 'KitchenGardenNutriGarden',



    IPAdress: 'IP',
    rblKnowTargetHH: 'VOKnowTargetHH',
    txtTargetHHFY: 'VOTargetHHFY',
    txtHHMobilizedFY: 'VOHHMobilizedFY',
    txtDateNRLMIntoGP: 'DAYNRLMDate',

};

/*
|--------------------------------------------------------------------------
| SHG Member Details Mapping
|--------------------------------------------------------------------------
*/

const shgMemberMap = {
    txtSHGName: 'SHGName',
    txtMemberName: 'MemberName',
    ddlGender: 'Gender',
    txtGroupFormationDate: 'GroupFormationDate',
    ddlMotivatedSHG: 'MotivatedSHG',
    rblSHGReceivedTraining: 'SHGsTrainingReceived',
    ddlTrainingProvidedBy: 'WhoProvidedTraining',
    ddlRevivalSHG: 'RevivalSHG',
    ddlSHGMembersContributing: 'SHGMembersContributing',
    rblLendingFunds: 'LendingFunds',
    txtNoLendingFunds: 'NoLendingFunds',
    rblPaymentInterLending: 'PaymentInterLending',
    txtNoPaymentInterLending: 'NoPaymentInterLending',
    ddlMembersAwareness: 'MembersUnderstandDepositing',
    ddlMembersAwarenessBookKeeping: 'MembersAwareBookKeeping',
    txtRFReceivedAmt: 'RFReceivedAmount',
    txtCIFReceivedAmt: 'CIFReceivedAmount',
    txtSHGFunds: 'SHGFunds',
    txtCorpusSHG: 'CorpusSHG',
    txtDateOfJoining: 'DateOfJoining',
    rblReceiveRF: 'RFReceived',
    rblSHGReceivedCIF: 'CIFReceived',
    txtNoReceiveRF: 'NoRFReceived',
    txtNoSHGReceivedCIF: 'NoCIFReceived',
    txtNoSHGReceivedTraining: 'NoSHGReceivedTraining',
    txtOtherTrainingProvidedBy: 'OtherTrainingProvidedBy',
};

/*
|--------------------------------------------------------------------------
| VO Details Mapping
|--------------------------------------------------------------------------
*/

const voDetailsMap = {
    txtFooterName: 'VOName',
    ddlFooterPosition: 'Position',
    txtFooterAge: 'Age',
    ddlFooterGender: 'Gender',
    ddlFooterCast: 'CastCategory',
};

/*
|--------------------------------------------------------------------------
| DAY-NRLM Save Handler
|--------------------------------------------------------------------------
*/

exports.saveDAYNRLM = makeSaveHandler({
    mainTable: 'DAYNRLMMain',
    imageFolder: 'DAYNRLM',

    lgdKeys: {
        LGD_State_Code: 'LgdStateCode',
        LGD_District_Code: 'LgdDistrictCode',
        LGD_Block_Code: 'LgdBlockCode',
        LGD_Panchayat_Code: 'LgdPanchayatCode',
        LGD_Village_Code: 'LgdVillageCode',
    },

    mainMap,

    audit: {
        ip: 'IP',
        createdBy: 'CreatedBy',
        createdOn: 'CreatedOn',
        updatedBy: 'UpdatedBy',
        updatedOn: 'UpdatedOn',
        saveAsDraft: 'SaveAsDraft',
    },

    children: [
        {
            key: 'SHGMemberDetails',
            table: 'DAYNRLMSHGMember',
            fk: 'DAYNRLMSNo',
            map: shgMemberMap,
        },
        {
            key: 'VODetails',
            table: 'DAYNRLMVODetails',
            fk: 'DAYNRLMSNo',
            map: voDetailsMap,
        },
    ],
});
