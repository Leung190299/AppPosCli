import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type BackInfoOCRtype = {
  checksum_final?: string;
  checksum_final_validate?: string;
  country?: string;
  dob?: string;
  dob_checksum?: string;
  dob_checksum_validate?: string;
  document_number?: string;
  document_number_checksum?: string;
  document_number_checksum_validate?: string;
  due_date?: string;
  due_date_checksum?: string;
  due_date_checksum_validate?: string;
  gender?: string;
  given_name?: string;
  identification_sign?: string;
  identification_sign_box?: number[];
  identification_sign_confidence?: number;
  image?: string;
  issue_date?: string;
  issue_date_box?: number[];
  issue_date_confidence?: number;
  issued_at?: string;
  issued_at_box?: null;
  issued_at_confidence?: number;
  mrz_confidence?: number;
  nationality?: string;
  person_number?: string;
  sur_name?: string;
};

export type FontInfoOCRtype = {
  address?: string;
  address_box?: number[];
  address_confidence?: number;
  address_district?: string;
  address_district_code?: string;
  address_town?: string;
  address_town_code?: string;
  address_ward?: string;
  address_ward_code?: string;
  dob?: string;
  dob_box?: number[];
  dob_confidence?: number;
  due_date?: string;
  due_date_box?: number[];
  due_date_confidence?: number;
  gender?: string;
  gender_box?: number[];
  gender_confidence?: number;
  hometown?: string;
  hometown_box?: number[];
  hometown_confidence?: number;
  hometown_district?: string;
  hometown_district_code?: string;
  hometown_town?: string;
  hometown_town_code?: string;
  hometown_ward?: string;
  hometown_ward_code?: string;
  id?: string;
  id_box?: number[];
  id_confidence?: number;
  image?: string;
  name?: string;
  name_box?: number[];
  name_confidence?: number;
  nationality?: string;
  nationality_box?: number[];
  nationality_confidence?: number;
};

type infoOcrFont = {
  info: FontInfoOCRtype;
  invalidCode: string;
  invalidMessage: string;
  type: string;
  valid: string;
};
type infoOcrBack = {
  info: BackInfoOCRtype;
  invalidCode: string;
  invalidMessage: string;
  type: string;
  valid: string;
};

type cardOCRstate = {
  infoCardFont?: infoOcrFont;
  infoCardBack?: infoOcrBack;
};

const initialState: cardOCRstate = {
  infoCardFont: undefined,
  infoCardBack: undefined,
};

const cardOcrSlice = createSlice({
  name: "cardOrcReducer",
  initialState,
  reducers: {
    addInfoOCR: (state: cardOCRstate, action: PayloadAction<cardOCRstate>) => {
      state.infoCardBack = action.payload.infoCardBack;
      state.infoCardFont = action.payload.infoCardFont;
    },
    removeInfoOCR(state: cardOCRstate, action: PayloadAction<any>) {
      state.infoCardFont = undefined;
      state.infoCardBack = undefined;
    },
  },
});

export const { addInfoOCR, removeInfoOCR } = cardOcrSlice.actions;
export default cardOcrSlice.reducer;
