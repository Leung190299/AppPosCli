import { ActionSheets } from '@/src/components';
import { login } from "@/src/services/AuthService";
import { getUserCredentials, saveUserCredentials } from "@/src/utils/authStorage";
import { AxiosError } from 'axios';
import { useCallback, useEffect, useState } from "react";

export const useSignInForm = (fcmToken: string) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [checked, setChecked] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadCredentials = async () => {
      const credentials = await getUserCredentials();
      if (credentials?.checked) {
        setUsername(credentials.username);
        setPassword(credentials.password);
        setChecked(credentials.checked);
      }
    };
    loadCredentials();
  }, []);

  const handleUsernameChange = (value: string) => {
    setUsername(value);
    setError("");
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    setError("");
  };

  const handleCheckboxChange = (value: boolean) => {
    setChecked(value);
  };

    const handleSubmit = useCallback(async () => {
        if (!username || !password) {
            const message = !username && !password ? "Vui lòng nhập đủ thông tin" : !username ? "Vui lòng nhập Tên tài khoản!" : "Vui lòng nhập mật khẩu!";
            ActionSheets.showAlert({ content: message });
            return;
        }
      try {
        const result = await login(username.toLocaleLowerCase().trim(), password.trim(), fcmToken);
        console.log('Login successful:', result);
        await saveUserCredentials(username, password, checked);
          return result;

    } catch (error: any) {
        if (error instanceof AxiosError) {
          ActionSheets.showAlert({ content: error.response?.data?.message });
        } else {
          ActionSheets.showAlert({ content: error.message });
        }
      }
  }, [username, password, checked, fcmToken]);

  return {
    username,
    password,
    checked,
    error,
    handleUsernameChange,
    handlePasswordChange,
    handleCheckboxChange,
    handleSubmit
  };
};
