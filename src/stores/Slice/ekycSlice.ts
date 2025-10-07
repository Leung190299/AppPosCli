import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type EkycInfoState = {
  imgFont: string;
  imgBack: string;
  imgPortrait: string;
};

const initialState: EkycInfoState = {
  imgFont: "",
  imgBack: "",
  imgPortrait: "",
};

const ekycSlice = createSlice({
  name: "ekycReducer",
  initialState,
  reducers: {
    addInfo: (state: EkycInfoState, action: PayloadAction<EkycInfoState>) => {
      state.imgFont = action.payload.imgFont;
      state.imgBack = action.payload.imgBack;
      state.imgPortrait = action.payload.imgPortrait;
    },
    removeInfo(state: EkycInfoState) {
      state.imgFont = "";
      state.imgBack = "";
      state.imgPortrait = "";
    },
  },
});

export const { addInfo, removeInfo } = ekycSlice.actions;
export default ekycSlice.reducer;
