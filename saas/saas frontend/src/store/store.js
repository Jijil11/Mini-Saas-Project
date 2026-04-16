import { configureStore, createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: { darkMode: false, sidebarOpen: true },
  reducers: {
    toggleDarkMode: (state) => { state.darkMode = !state.darkMode; },
  }
});

export const { toggleDarkMode } = uiSlice.actions;
export const store = configureStore({ reducer: { ui: uiSlice.reducer } });