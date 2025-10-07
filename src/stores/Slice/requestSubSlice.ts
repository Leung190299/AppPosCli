import { Kyc, SubsInfo } from "@/src/models/ChangeSim";
import { PayloadAction, createSlice } from "@reduxjs/toolkit";

const initialState: { Kyc: Kyc; SubsInfo: SubsInfo } = {
  Kyc: {
    DOC_TYPE: true,
    DOC_TYPE_TEXT: "",
    IDNUMBER: true,
    FULLNAME: true,
    FULLNAME_TEXT: "",
    GENDER: true,
    BIRTHDAY: true,
    ADDRESS: true,
    IDNUMBER_TEXT: "",
    GENDER_TEXT: "",
    BIRTHDAY_TEXT: "",
    ADDRESS_TEXT: "",
    ADDRESS_SCORE: 0,
    NATIONALITY: "",
    PLACEDATE: true,
    PLACEOFISSUE: true,
    PLACEDATE_TEXT: "",
    PLACEOFISSUE_TEXT: "",
    STATUS: true,
  },
  SubsInfo: {
    FULLNAME: "",
    IDNUMBER: "",
    BIRTHDAY: "",
    GENDER: "",
    IDNUMBERTYPE: "",
    PLACEOFISSUE: "",
    PLACEDATE: "",
    AGENTID: "",
    REGISTERDATE: "",
    NATIONALITYID: "",
    ADDRESS: "",
    NATIONALITY: "",
    DOC_TYPE: "",
    NUM_TYPE: "",
    NUM_PRICE: 0,
    AGENT: "",
    approveStatus: {},
    oc: "",
    ic: "",
    NGAY_HM: "",
    coreBalance: 0,
    coreBalanceExp: "",
  },
};

const requestSubSlice = createSlice({
    name: "requestSubReducer",
    initialState,
    reducers:{
        addKycInfo:(state,action:PayloadAction<Kyc>) => {
            state.Kyc={...state.Kyc,...action.payload}
            return state
        },
        addSubsInfo:(state,action:PayloadAction<SubsInfo>) => {
            state.SubsInfo={...state.SubsInfo,...action.payload}
            return state
        },
        removeSubInfo(state){
            return initialState
        }
    }
})

export const { addKycInfo, addSubsInfo,removeSubInfo} = requestSubSlice.actions;
export default requestSubSlice.reducer;