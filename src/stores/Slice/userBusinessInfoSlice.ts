import { UserBusinessInfo } from '@/src/models/UserRequest';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UserBusinessInfoState {
  userBusinessInfo: UserBusinessInfo;
}

const initialState: UserBusinessInfoState = {
  userBusinessInfo: {
    fullName: '',
    national: '',
    birthday: '',
    cardId: '',
    place: '',
    licenseDate: '',
    userAddress: '',
    phone: '',
    bankNumber: '',
    bankName: '',
    taxCode: '',
    signature: '',
    storeAddress: '',
    city: '',
    huyen: '',
    xa: '',
    gender: '',
    businessPlace: '',
    businessDate: '',
    businessAddr: '',
    businessCode: '',
    business_number: '',
    
  }
};

const userBusinessInfoSlice = createSlice({
  name: 'userBusinessInfo',
  initialState,
  reducers: {
    updateFullName: (state, action: PayloadAction<string>) => {
      state.userBusinessInfo.fullName = action.payload;
    },
    updateNational: (state, action: PayloadAction<string>) => {
      state.userBusinessInfo.national = action.payload;
    },
    updateBirthday: (state, action: PayloadAction<string>) => {
      state.userBusinessInfo.birthday = action.payload;
    },
    updateCardId: (state, action: PayloadAction<string>) => {
      state.userBusinessInfo.cardId = action.payload;
    },
    updatePlace: (state, action: PayloadAction<string>) => {
      state.userBusinessInfo.place = action.payload;
    },
    updateLicenseDate: (state, action: PayloadAction<string>) => {
      state.userBusinessInfo.licenseDate = action.payload;
    },
    updateUserAddress: (state, action: PayloadAction<string>) => {
      state.userBusinessInfo.userAddress = action.payload;
    },
    updatePhone: (state, action: PayloadAction<string>) => {
      state.userBusinessInfo.phone = action.payload;
    },
    updateBankNumber: (state, action: PayloadAction<string>) => {
      state.userBusinessInfo.bankNumber = action.payload;
    },
    updateBankName: (state, action: PayloadAction<string>) => {
      state.userBusinessInfo.bankName = action.payload;
    },
    updateTaxCode: (state, action: PayloadAction<string>) => {
      state.userBusinessInfo.taxCode = action.payload;
    },
    updateSignature: (state, action: PayloadAction<string>) => {
      state.userBusinessInfo.signature = action.payload;
    },
    updateStoreAddress: (state, action: PayloadAction<string>) => {
      state.userBusinessInfo.storeAddress = action.payload;
    },
    updateCity: (state, action: PayloadAction<string>) => {
      state.userBusinessInfo.city = action.payload;
    },
    updateHuyen: (state, action: PayloadAction<string>) => {
      state.userBusinessInfo.huyen = action.payload;
    },
    updateXa: (state, action: PayloadAction<string>) => {
      state.userBusinessInfo.xa = action.payload;
    },
    updateGender: (state, action: PayloadAction<string>) => {
      state.userBusinessInfo.gender = action.payload;
    },
    updateBusinessPlace: (state, action: PayloadAction<string>) => {
      state.userBusinessInfo.businessPlace = action.payload;
    },
    updateBusinessDate: (state, action: PayloadAction<string>) => {
      state.userBusinessInfo.businessDate = action.payload;
    },
    updateBusinessAddr: (state, action: PayloadAction<string>) => {
      state.userBusinessInfo.businessAddr = action.payload;
    },
    updateBusinessCode: (state, action: PayloadAction<string>) => {
      state.userBusinessInfo.businessCode = action.payload;
    },
    updateUserBusinessInfo: (state, action: PayloadAction<Partial<UserBusinessInfo>>) => {
      state.userBusinessInfo = { ...state.userBusinessInfo, ...action.payload };
    },
    resetUserBusinessInfo: (state) => {
      state.userBusinessInfo = initialState.userBusinessInfo;
    }
    
  }
});

export const {
  updateFullName,
  updateNational,
  updateBirthday,
  updateCardId,
  updatePlace,
  updateLicenseDate,
  updateUserAddress,
  updatePhone,
  updateBankNumber,
  updateBankName,
  updateTaxCode,
  updateSignature,
  updateStoreAddress,
  updateCity,
  updateHuyen,
  updateXa,
  updateGender,
  updateBusinessPlace,
  updateBusinessDate,
  updateBusinessAddr,
  updateBusinessCode,
  updateUserBusinessInfo,
  resetUserBusinessInfo
} = userBusinessInfoSlice.actions;

export default userBusinessInfoSlice.reducer;