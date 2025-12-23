import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const initialState = {
  tickets: [],
  currentTicket: null,
  isLoading: false,
  isError: false,
  isSuccess: false,
  message: ''
};

// Get auth header
const getAuthHeader = (getState) => {
  const token = getState().auth.token;
  return { headers: { Authorization: `Bearer ${token}` } };
};

// Get all tickets
export const getTickets = createAsyncThunk(
  'tickets/getAll',
  async (filters, thunkAPI) => {
    try {
      const config = getAuthHeader(thunkAPI.getState);
      const params = new URLSearchParams(filters).toString();
      const response = await axios.get(`${API_URL}/tickets?${params}`, config);
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Get single ticket
export const getTicket = createAsyncThunk(
  'tickets/getOne',
  async (id, thunkAPI) => {
    try {
      const config = getAuthHeader(thunkAPI.getState);
      const response = await axios.get(`${API_URL}/tickets/${id}`, config);
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Create ticket
export const createTicket = createAsyncThunk(
  'tickets/create',
  async (ticketData, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.token;
      const response = await axios.post(`${API_URL}/tickets`, ticketData, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Update ticket
export const updateTicket = createAsyncThunk(
  'tickets/update',
  async ({ id, updates }, thunkAPI) => {
    try {
      const config = getAuthHeader(thunkAPI.getState);
      const response = await axios.put(`${API_URL}/tickets/${id}`, updates, config);
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Delete ticket
export const deleteTicket = createAsyncThunk(
  'tickets/delete',
  async (id, thunkAPI) => {
    try {
      const config = getAuthHeader(thunkAPI.getState);
      await axios.delete(`${API_URL}/tickets/${id}`, config);
      return id;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

export const ticketSlice = createSlice({
  name: 'tickets',
  initialState,
  reducers: {
    reset: (state) => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.message = '';
    },
    clearCurrentTicket: (state) => {
      state.currentTicket = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(getTickets.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getTickets.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.tickets = action.payload.tickets;
      })
      .addCase(getTickets.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(getTicket.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getTicket.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentTicket = action.payload.ticket;
      })
      .addCase(getTicket.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(createTicket.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(createTicket.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.tickets.unshift(action.payload.ticket);
      })
      .addCase(createTicket.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })
      .addCase(updateTicket.fulfilled, (state, action) => {
        state.isSuccess = true;
        state.currentTicket = action.payload.ticket;
        const index = state.tickets.findIndex(t => t._id === action.payload.ticket._id);
        if (index !== -1) {
          state.tickets[index] = action.payload.ticket;
        }
      })
      .addCase(deleteTicket.fulfilled, (state, action) => {
        state.isSuccess = true;
        state.tickets = state.tickets.filter(t => t._id !== action.payload);
      });
  }
});

export const { reset, clearCurrentTicket } = ticketSlice.actions;
export default ticketSlice.reducer;
