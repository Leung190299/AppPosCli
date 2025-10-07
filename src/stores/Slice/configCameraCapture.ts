import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type ICaptureConfig = {
  minWidth: any;
  minHeigh: any;
  quality: any;
  videoCallPercent?: any;
};

const initialState: ICaptureConfig = {
  minWidth: 800,
  minHeigh: 800,
  quality: 0.4,
  videoCallPercent: 1,
};

const configCameraCaptureSlice = createSlice({
  name: "configCameraCaptureReducer",
  initialState,

  reducers: {
    addConfigCamera: (state: ICaptureConfig, action: PayloadAction<ICaptureConfig>) => {
      state.minWidth = action.payload.minWidth;
      state.minHeigh = action.payload.minHeigh;
      state.quality = action.payload.quality
      state.videoCallPercent = action.payload.videoCallPercent
    },
    removeConfigCamera(state: ICaptureConfig) {
      state.minWidth = 800;
      state.minHeigh = 800;
      state.quality = 0.2
      state.videoCallPercent = 1
    },
  },
});

export const { addConfigCamera, removeConfigCamera } = configCameraCaptureSlice.actions;
export default configCameraCaptureSlice.reducer;
