import { configureStore } from "@reduxjs/toolkit";
import { createLogger } from "redux-logger";

import OcrReducer from "./Slice/cardOcrSlice";
import configCameraCapture from "./Slice/configCameraCapture";
import contractInfoReducer from "./Slice/contractInfoSlice";
import CurrentModeReducer from "./Slice/currentActionSlice";
import ekycChangeSimReducer from "./Slice/ekycChangeSimSlice";
import EkycReducer from "./Slice/ekycSlice";
import InfoUserReducer from "./Slice/infoUserSlice";
import requestSubReducer from "./Slice/requestSubSlice";
import SimCheckReducer from "./Slice/simCheckSlice";
import userBusinessInfoReducer from "./Slice/userBusinessInfoSlice";

const logger = createLogger();

export const store = configureStore({
  reducer: {
    ekyc: EkycReducer,
    simCheck: SimCheckReducer,
    ocrInfo: OcrReducer,
    screenMode: CurrentModeReducer,
    infoUser: InfoUserReducer,
    ekycChangeSim: ekycChangeSimReducer,
    requestSub: requestSubReducer,
    configCapture: configCameraCapture,
    contractInfo: contractInfoReducer,
    userBusinessInfo: userBusinessInfoReducer,
  },
 
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch;
