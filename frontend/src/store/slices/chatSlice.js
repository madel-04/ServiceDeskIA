import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const initialState = {
  messages: [],
  isLoading: false,
  isError: false,
  message: ''
};

const getAuthHeader = (getState) => {
  const token = getState().auth.token;
  return { headers: { Authorization: `Bearer ${token}` } };
};

export const getMessages = createAsyncThunk(
  'chat/getMessages',
  async (ticketId, thunkAPI) => {
    try {
      const config = getAuthHeader(thunkAPI.getState);
      const response = await axios.get(`${API_URL}/chat/${ticketId}`, config);
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async ({ ticketId, message }, thunkAPI) => {
    try {
      const config = getAuthHeader(thunkAPI.getState);
      const response = await axios.post(`${API_URL}/chat/${ticketId}`, { message }, config);
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    reset: (state) => {
      state.messages = [];
      state.isLoading = false;
      state.isError = false;
      state.message = '';
    },
    addMessage: (state, action) => {
      state.messages.push(action.payload);
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(getMessages.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getMessages.fulfilled, (state, action) => {
        state.isLoading = false;
        state.messages = action.payload.messages;
      })
      .addCase(getMessages.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.messages.push(action.payload.message);
      });
  }
});

export const { reset, addMessage } = chatSlice.actions;
export default chatSlice.reducer;
