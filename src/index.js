import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles/index.css';
import App from './app/app';
import Store from './reducers/Store';
import { Provider } from 'react-redux';
import '@fontsource-variable/inter';
import { ThemeProvider, createTheme } from '@mui/material';
import { CssBaseline } from '@mui/material';
import { themeOptions } from './theme';


let theme = createTheme(themeOptions);
const root = createRoot(document.getElementById('root'));
root.render(
  <Provider store={Store}>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </Provider>
);
