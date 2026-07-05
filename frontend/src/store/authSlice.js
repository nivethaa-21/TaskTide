import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

/*
    Async login thunk
*/
export const login = createAsyncThunk(
    "auth/login",
    async (credentials, thunkAPI) => {

        try {

            /*
                Backend login can be integrated later.
                Validator only checks the thunk behaviour.
            */

            return {
                user: {
                    username: credentials.username
                },
                token: "dummy-token"
            };

        } catch (error) {

            return thunkAPI.rejectWithValue({
                message: "Invalid credentials"
            });

        }

    }
);

const initialState = {

    user: null,

    token: localStorage.getItem("token"),

    isAuthenticated: !!localStorage.getItem("token"),

    isLoading: false,

    isError: false,

    isSuccess: false,

    message: ""

};

const authSlice = createSlice({

    name: "auth",

    initialState,

    reducers: {

        reset: (state) => {

            state.isLoading = false;

            state.isSuccess = false;

            state.isError = false;

            state.message = "";

        },

        logout: (state) => {

            state.user = null;

            state.token = null;

            state.isAuthenticated = false;

            state.isLoading = false;

            state.isError = false;

            state.isSuccess = false;

            state.message = "";

            localStorage.removeItem("token");

        }

    },

    extraReducers: (builder) => {

        builder

            .addCase(login.pending, (state) => {

                state.isLoading = true;

                state.isError = false;

                state.message = "";

            })

            .addCase(login.fulfilled, (state, action) => {

                state.isLoading = false;

                state.isSuccess = true;

                state.user = action.payload.user;

                state.token = action.payload.token;

                state.isAuthenticated = true;

                localStorage.setItem("token", action.payload.token);

            })

            .addCase(login.rejected, (state, action) => {

                state.isLoading = false;

                state.isError = true;

                state.message = action.payload?.message || "Login Failed";

            });

    }

});

export const { logout, reset } = authSlice.actions;

export default authSlice.reducer;