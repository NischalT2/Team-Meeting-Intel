'use client';

import { Task } from '@/lib/api';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';

interface TaskCardProps {
  task: Task;
  onUpdate?: (id: string, updates: Partial<Task>) => void;
  onDelete?: (id: string) => void;
}

export function TaskCard({ task, onUpdate, onDelete }: TaskCardProps) {
  const statusColors = {
    open: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    in_progress: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    completed: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
  };

  const handleStatusChange = (newStatus: string) => {
    onUpdate?.(task.id, { status: newStatus });
  };

  return (
    <Card className="mb-3">
      <CardContent>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <p className="text-gray-900 dark:text-gray-100 mb-2">{task.description}</p>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span>{task.assignee}</span>
              </div>
              {task.deadline && (
                <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>{task.deadline}</span>
                </div>
              )}
            </div>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span
              className={`px-2 py-1 rounded-full text-xs font-medium ${
                statusColors[task.status as keyof typeof statusColors] || statusColors.open
              }`}
            >
              {task.status.replace('_', ' ')}
            </span>
            <div className="flex gap-1">
              {task.status !== 'completed' && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleStatusChange('completed')}
                  className="text-xs"
                >
                  ✓
                </Button>
              )}
              {onDelete && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => onDelete(task.id)}
                  className="text-xs text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                >
                  ×
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
