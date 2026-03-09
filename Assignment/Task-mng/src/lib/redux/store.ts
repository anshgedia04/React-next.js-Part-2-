import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import tasksReducer from './slices/tasksSlice';
import uiReducer from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    tasks: tasksReducer,
    ui: uiReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types (Firebase Timestamp serialization)
        ignoredActions: [
          'tasks/fetchTasks/fulfilled',
          'tasks/fetchTaskById/fulfilled',
          'tasks/createTask/fulfilled',
          'tasks/updateTask/fulfilled',
        ],
        // Ignore these paths in the state
        ignoredPaths: ['tasks.items', 'tasks.selectedTask'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
