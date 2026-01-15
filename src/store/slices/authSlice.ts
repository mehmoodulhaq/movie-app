import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import {
  signUpAction,
  signInAction,
  logOutAction,
  getCurrentUserAction,
  refreshAction,
} from '@/lib/auth/actions';

/* =======================
   TYPES
======================= */

export interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  sessions: Array<{ id: string; createdAt: string; expiresAt: string; revoked: boolean; replacedByTokenId?: string | null }>;
  sessionsLoading: boolean;
  sessionsError: string | null;
}

/* =======================
   INITIAL STATE
======================= */

const initialState: AuthState = {
  user: null,
  token: null,
  loading: false,
  error: null,
  isAuthenticated: false,
  sessions: [],
  sessionsLoading: false,
  sessionsError: null,
};

/* =======================
   ASYNC THUNKS
======================= */

export const signUp = createAsyncThunk<
  { user: User | null; token: string | null },
  { email: string; password: string; name: string },
  { rejectValue: string }
>('auth/signUp', async (credentials, { rejectWithValue }) => {
  try {
    const response = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });

    const res = await response.json();

    if (!res.success) {
      return rejectWithValue(res.error || res.message);
    }

    return { user: res.user ?? null, token: res.token ?? null };
  } catch (err: any) {
    return rejectWithValue(err.message || 'Sign up failed');
  }
});

export const signIn = createAsyncThunk<
  { user: User | null; token: string | null },
  { email: string; password: string; rememberMe?: boolean },
  { rejectValue: string }
>('auth/signIn', async (credentials, { rejectWithValue }) => {
  try {
    const response = await fetch('/api/auth/signin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });

    const res = await response.json();

    if (!res.success) {
      return rejectWithValue(res.error || res.message);
    }

    return { user: res.user ?? null, token: res.token ?? null };
  } catch (err: any) {
    return rejectWithValue(err.message || 'Sign in failed');
  }
});

export const logOut = createAsyncThunk<void, void, { rejectValue: string }>(
  'auth/logOut',
  async (_, { rejectWithValue }) => {
    try {
      const response = await fetch('/api/auth/signout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      const res = await response.json();
      if (!res.success) {
        return rejectWithValue(res.error || res.message);
      }
    } catch (err: any) {
      return rejectWithValue(err.message || 'Log out failed');
    }
  }
);

export const getCurrentUser = createAsyncThunk<
  User | null,
  void,
  { rejectValue: string }
>('auth/getCurrentUser', async (_, { rejectWithValue }) => {
  try {
    return await getCurrentUserAction();
  } catch (err: any) {
    return rejectWithValue(err.message || 'Failed to fetch user');
  }
});

export const refreshAuth = createAsyncThunk<
  { user: User | null; token: string | null },
  void,
  { rejectValue: string }
>('auth/refresh', async (_, { rejectWithValue }) => {
  try {
    const res = await refreshAction();
    if (!res.success) {
      return rejectWithValue(res.error || res.message);
    }
    return { user: res.user ?? null, token: res.token ?? null };
  } catch (err: any) {
    return rejectWithValue(err.message || 'Refresh failed');
  }
});

export const listSessions = createAsyncThunk<
  Array<{ id: string; createdAt: string; expiresAt: string; revoked: boolean; replacedByTokenId?: string | null }>,
  void,
  { rejectValue: string }
>('auth/listSessions', async (_, { rejectWithValue }) => {
  try {
    const { listSessionsAction } = await import('@/lib/auth/actions');
    const res = await listSessionsAction();
    if (!res.success) return rejectWithValue(res.error || res.message || 'Failed to list sessions');
    return res.sessions ?? [];
  } catch (err: any) {
    return rejectWithValue(err.message || 'Failed to list sessions');
  }
});

export const revokeSession = createAsyncThunk<
  { id: string },
  { id: string },
  { rejectValue: string }
>('auth/revokeSession', async ({ id }, { rejectWithValue }) => {
  try {
    const { revokeSessionAction } = await import('@/lib/auth/actions');
    const res = await revokeSessionAction(id);
    if (!res.success) return rejectWithValue(res.error || res.message || 'Failed to revoke');
    return { id };
  } catch (err: any) {
    return rejectWithValue(err.message || 'Failed to revoke');
  }
});

/* =======================
   SLICE
======================= */

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError(state) {
      state.error = null;
    },
    setUser(state, action: PayloadAction<User | null>) {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
    },
    resetAuth(state) {
      state.user = null;
      state.token = null;
      state.error = null;
      state.isAuthenticated = false;
    },
  },
  extraReducers: (builder) => {
    builder
      // SIGN UP
      .addCase(signUp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signUp.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        if (process.env.NODE_ENV !== 'production') {
          state.token = action.payload.token;
        } else {
          state.token = null;
        }
        state.isAuthenticated = true;
      })
      .addCase(signUp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? null;
      })

      // SIGN IN
      .addCase(signIn.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signIn.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        if (process.env.NODE_ENV !== 'production') {
          state.token = action.payload.token;
        } else {
          state.token = null;
        }
        state.isAuthenticated = true;
      })
      .addCase(signIn.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? null;
      })

      // LOG OUT
      .addCase(logOut.pending, (state) => {
        state.loading = true;
      })
      .addCase(logOut.fulfilled, (state) => {
        state.loading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
      })
      .addCase(logOut.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? null;
      })

      // GET CURRENT USER
      .addCase(getCurrentUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(getCurrentUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = !!action.payload;
      })
      .addCase(getCurrentUser.rejected, (state) => {
        state.loading = false;
        state.user = null;
        state.isAuthenticated = false;
      })

      // REFRESH
      .addCase(refreshAuth.pending, (state) => {
        state.loading = true;
      })
      .addCase(refreshAuth.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        if (process.env.NODE_ENV !== 'production') {
          state.token = action.payload.token;
        } else {
          state.token = null;
        }
        state.isAuthenticated = !!action.payload.user;
      })
      .addCase(refreshAuth.rejected, (state) => {
        state.loading = false;
        state.user = null;
        state.token = null;
        state.isAuthenticated = false;
      });
    // SESSIONS
    builder
      .addCase(listSessions.pending, (state) => {
        state.sessionsLoading = true;
        state.sessionsError = null;
      })
      .addCase(listSessions.fulfilled, (state, action) => {
        state.sessionsLoading = false;
        state.sessions = action.payload;
      })
      .addCase(listSessions.rejected, (state, action) => {
        state.sessionsLoading = false;
        state.sessionsError = action.payload ?? null;
      })
      .addCase(revokeSession.pending, (state) => {
        state.sessionsLoading = true;
        state.sessionsError = null;
      })
      .addCase(revokeSession.fulfilled, (state, action) => {
        state.sessionsLoading = false;
        state.sessions = state.sessions.filter((s) => s.id !== action.payload.id);
      })
      .addCase(revokeSession.rejected, (state, action) => {
        state.sessionsLoading = false;
        state.sessionsError = action.payload ?? null;
      });
  },
});

export const { clearError, setUser, resetAuth } = authSlice.actions;
export default authSlice.reducer;
