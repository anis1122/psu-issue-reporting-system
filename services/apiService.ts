
import { Issue, ActivityLog, UserRole } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';


export const apiService = {
  // --- AUTH ---
  async login(username: string, password: string): Promise<any> {
    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        const data = await res.json();
        
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Login failed');
        }
        return data.user;

    } catch (err: any) {
        console.error("Login Error:", err);
        throw new Error(err.message || 'Unable to connect to server');
    }
  },

  // --- DASHBOARD ---
  async getStats(): Promise<any> {
      const res = await fetch(`${API_URL}/dashboard/stats`);
      if(!res.ok) throw new Error('Failed to fetch stats');
      return await res.json();
  },

  // --- ISSUES ---
  async getIssues(params?: { status?: string, category?: string, search?: string }): Promise<Issue[]> {
    const query = new URLSearchParams(params as any).toString();
    const res = await fetch(`${API_URL}/issues?${query}`);
    if (!res.ok) throw new Error('Failed to fetch issues');
    return await res.json();
  },

  async getIssueById(id: string): Promise<Issue | undefined> {
    const res = await fetch(`${API_URL}/issues/${id}`);
    if (res.status === 404) return undefined;
    if (!res.ok) throw new Error('Failed to fetch issue');
    return await res.json();
  },

  async getRecentActivities(): Promise<ActivityLog[]> {
    const res = await fetch(`${API_URL}/activities`);
    if(!res.ok) throw new Error('Failed to fetch activities');
    return await res.json();
  },

  // --- CREATE ---
  async addIssueWithFiles(formData: FormData): Promise<Issue> {
    const res = await fetch(`${API_URL}/issues`, {
        method: 'POST',
        body: formData,
    });
    if (!res.ok) throw new Error('Failed to create issue');
    const response = await res.json();
    return { id: response.id } as Issue;
  },

  // --- UPDATE ---
  async updateIssue(id: string, updates: Partial<Issue>, user: string = 'System'): Promise<Issue> {
    const res = await fetch(`${API_URL}/issues/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...updates, user }),
    });
    if (!res.ok) throw new Error('Failed to update');
    // Refetch to get updated state
    return (await this.getIssueById(id))!;
  },

  async addComment(id: string, message: string, user: string, role: UserRole, isInternal: boolean = false): Promise<Issue> {
    const res = await fetch(`${API_URL}/issues/${id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, user, role, isInternal }),
    });
    if (!res.ok) throw new Error('Failed to add comment');
    return (await this.getIssueById(id))!;
  },

  async bulkUpdate(ids: string[], updates: Partial<Issue>, user: string = 'Admin'): Promise<void> {
    const res = await fetch(`${API_URL}/issues/bulk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids, updates, user }),
    });
    if (!res.ok) throw new Error('Failed to bulk update');
  }
};
