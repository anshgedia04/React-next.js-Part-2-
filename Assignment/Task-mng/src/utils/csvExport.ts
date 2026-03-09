import Papa from 'papaparse';
import { Task } from '@/types';
import { formatDateTime } from './dateHelpers';

export function exportTasksToCSV(tasks: Task[], filename?: string): void {
  const data = tasks.map((task) => ({
    ID: task.id,
    Title: task.title,
    Description: task.description,
    Status: task.status,
    'Due Date': formatDateTime(task.dueDate),
    'Owner ID': task.ownerId,
    'Assigned To': task.assignedTo || '',
    'Created At': formatDateTime(task.createdAt),
    'Updated At': formatDateTime(task.updatedAt),
  }));

  const csv = Papa.unparse(data);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename || `tasks-${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
