import * as  React from 'react';

type AppTheme = {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  isLoading: boolean;
  loading: (value: boolean) => void;
};

export default React.createContext<AppTheme>({
  theme: 'light',
  toggleTheme: () => {},
  isLoading: false,
  loading: (value: boolean) => {},
});
