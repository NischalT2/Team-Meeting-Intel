import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Meeting {
  id: string;
  title: string;
  transcript: string | null;
  createdAt: string;
  tasks: Task[];
}

export interface Task {
  id: string;
  meetingId: string;
  description: string;
  assignee: string;
  deadline: string | null;
  status: string;
  createdAt: string;
}

// Meetings API
export const meetingsApi = {
  getAll: async (userId?: string): Promise<Meeting[]> => {
    const { data } = await api.get<Meeting[]>('/meetings', {
      params: userId ? { userId } : undefined,
    });
    return data;
  },

  getById: async (id: string): Promise<Meeting> => {
    const { data } = await api.get<Meeting>(`/meetings/${id}`);
    return data;
  },

  create: async (title: string, userId: string): Promise<Meeting> => {
    const { data } = await api.post<Meeting>('/meetings', { title, userId });
    return data;
  },

  updateTranscript: async (id: string, transcript: string): Promise<Meeting> => {
    const { data } = await api.patch<Meeting>(`/meetings/${id}/transcript`, { transcript });
    return data;
  },
};

// Tasks API
export const tasksApi = {
  getByMeeting: async (meetingId: string): Promise<Task[]> => {
    const { data } = await api.get<Task[]>(`/tasks/meeting/${meetingId}`);
    return data;
  },

  create: async (task: {
    meetingId: string;
    description: string;
    assignee?: string;
    deadline?: string;
    status?: string;
  }): Promise<Task> => {
    const { data } = await api.post<Task>('/tasks', task);
    return data;
  },

  update: async (id: string, updates: {
    description?: string;
    assignee?: string;
    deadline?: string | null;
    status?: string;
  }): Promise<Task> => {
    const { data } = await api.patch<Task>(`/tasks/${id}`, updates);
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/tasks/${id}`);
  },
};

// Transcription API
export const transcriptionApi = {
  transcribe: async (meetingId: string, audioFile: File): Promise<any> => {
    const formData = new FormData();
    formData.append('audio', audioFile);
    const { data } = await api.post(`/transcription/${meetingId}/transcribe`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
};

// Search API
export const searchApi = {
  search: async (query: string, userId?: string, type: 'all' | 'meetings' | 'tasks' = 'all', status?: string): Promise<{ meetings: Meeting[]; tasks: Task[] }> => {
    const { data } = await api.get('/search', {
      params: { q: query, userId, type, status },
    });
    return data;
  },
};

// Analytics API
export const analyticsApi = {
  getUserAnalytics: async (userId: string, startDate?: string, endDate?: string): Promise<any> => {
    const { data } = await api.get(`/analytics/${userId}`, {
      params: { startDate, endDate },
    });
    return data;
  },
};

export default api;
