import AsyncStorage from "@react-native-async-storage/async-storage";

interface UserData {
  apiKey: string;
  [key: string]: any;
}

export const saveAuthToken = async (token: string) => {
  await AsyncStorage.setItem("token", token);
};

export const getAuthToken = async () => {
  return await AsyncStorage.getItem("token");
};

export const saveUserData = async (userData: UserData) => {
  await AsyncStorage.setItem("userData", JSON.stringify(userData));
};

export const getUserData = async (): Promise<UserData | null> => {
  const data = await AsyncStorage.getItem("userData");
  return data ? JSON.parse(data) : null;
};

export const saveUserCredentials = async (username: string, password: string, checked: boolean) => {
    const user = { username, password, checked };
    await AsyncStorage.setItem("user", JSON.stringify(user));
}

export const getUserCredentials = async () => {
    const user = await AsyncStorage.getItem("user");
    return user ? JSON.parse(user) : null;
}

export const clearAuthData = async () => {
  await AsyncStorage.multiRemove(["token", "userData", "user"]);
};
