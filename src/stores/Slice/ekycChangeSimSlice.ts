import { CheckEkyc } from "@/src/models/ChangeSim";
import { PayloadAction, createSlice } from "@reduxjs/toolkit";

const initialState: CheckEkyc= {
    img1:{},
    img2:{},
    img3:{},
};

const ekycChangeSimSlice = createSlice({
    name: "ekycChangeSimReducer",
    initialState,
    reducers:{
        addImgInfo:(state:CheckEkyc,action:PayloadAction<CheckEkyc>) => {
            state={...state,...action.payload}
            return state
        },
        removeInfo(state:CheckEkyc){
            state.img1={};
            state.img2={};
            state.img3={};
        }
    }
})

export const { addImgInfo, removeInfo } = ekycChangeSimSlice.actions;
export default ekycChangeSimSlice.reducer;