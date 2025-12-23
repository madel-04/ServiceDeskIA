import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const initialState = {
  offices: [],
  currentOffice: null,
  isLoading: false,
  isError: false,
  message: ''
};

const getAuthHeader = (getState) => {
  const token = getState().auth.token;
  return { headers: { Authorization: `Bearer ${token}` } };
};

export const getOffices = createAsyncThunk(
  'offices/getAll',
  async (_, thunkAPI) => {
    try {
      const config = getAuthHeader(thunkAPI.getState);
      const response = await axios.get(`${API_URL}/offices`, config);
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const createOffice = createAsyncThunk(
  'offices/create',
  async (officeData, thunkAPI) => {
    try {
      const config = getAuthHeader(thunkAPI.getState);
      const response = await axios.post(`${API_URL}/offices`, officeData, config);
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const officeSlice = createSlice({
  name: 'offices',
  initialState,
  reducers: {
    reset: (state) => {
      state.isLoading = false;
      state.isError = false;
      state.message = '';
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(getOffices.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getOffices.fulfilled, (state, action) => {
        state.isLoading = false;
        state.offices = action.payload.offices;
      })
      .addCase(getOffices.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(createOffice.fulfilled, (state, action) => {
        state.offices.push(action.payload.office);
      });
  }
});

export const { reset } = officeSlice.actions;
export default officeSlice.reducer;
