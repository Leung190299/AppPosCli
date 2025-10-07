import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type ICurrent = {
  mode: string;
  nameScreen: string;
  type?: string;
};

const initialState: ICurrent = {
  mode: "",
  nameScreen: "",
};

const currentActionSlice = createSlice({
  name: "currentActionReducer",
  initialState,

  reducers: {
    addModeScreen: (state: ICurrent, action: PayloadAction<ICurrent>) => {
      state.mode = action.payload.mode;
      state.nameScreen = action.payload.nameScreen;
      state.type = action.payload.type;
    },
    removeModeScreen(state: ICurrent) {
      state.mode = "";
      state.nameScreen = "";
      state.type = undefined;
    },
  },
});

export const { addModeScreen, removeModeScreen } = currentActionSlice.actions;
export default currentActionSlice.reducer;
