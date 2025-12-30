'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { meetingsApi, tasksApi, Task, transcriptionApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TaskCard } from '@/components/task-card';
import { AudioRecorder } from '@/components/audio-recorder';
import { useSocket } from '@/hooks/use-socket';

export default function MeetingPage() {
  const params = useParams();
  const router = useRouter();
  const meetingId = params.id as string;
  const queryClient = useQueryClient();
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [newTaskAssignee, setNewTaskAssignee] = useState('');
  const [newTaskDeadline, setNewTaskDeadline] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  
  // Real-time sync
  const { socket, emit, on, off } = useSocket(meetingId);

  const { data: meeting, isLoading } = useQuery({
    queryKey: ['meeting', meetingId],
    queryFn: () => meetingsApi.getById(meetingId),
  });

  // Real-time updates
  useEffect(() => {
    if (!socket) return;

    const handleTaskUpdate = (task: Task) => {
      queryClient.setQueryData(['meeting', meetingId], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          tasks: old.tasks.map((t: Task) => (t.id === task.id ? task : t)),
        };
      });
    };

    const handleTaskCreate = (task: Task) => {
      queryClient.setQueryData(['meeting', meetingId], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          tasks: [...old.tasks, task],
        };
      });
    };

    const handleTaskDelete = ({ taskId }: { taskId: string }) => {
      queryClient.setQueryData(['meeting', meetingId], (old: any) => {
        if (!old) return old;
        return {
          ...old,
          tasks: old.tasks.filter((t: Task) => t.id !== taskId),
        };
      });
    };

    const handleTranscriptUpdate = (updatedMeeting: any) => {
      queryClient.setQueryData(['meeting', meetingId], updatedMeeting);
    };

    on('task-updated', handleTaskUpdate);
    on('task-created', handleTaskCreate);
    on('task-deleted', handleTaskDelete);
    on('transcript-updated', handleTranscriptUpdate);

    return () => {
      off('task-updated', handleTaskUpdate);
      off('task-created', handleTaskCreate);
      off('task-deleted', handleTaskDelete);
      off('transcript-updated', handleTranscriptUpdate);
    };
  }, [socket, meetingId, queryClient, on, off]);

  const createTaskMutation = useMutation({
    mutationFn: (task: { meetingId: string; description: string; assignee?: string; deadline?: string }) =>
      tasksApi.create(task),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meeting', meetingId] });
      setNewTaskDescription('');
      setNewTaskAssignee('');
      setNewTaskDeadline('');
    },
  });

  const updateTaskMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Partial<Task> }) =>
      tasksApi.update(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meeting', meetingId] });
    },
  });

  const deleteTaskMutation = useMutation({
    mutationFn: (id: string) => tasksApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meeting', meetingId] });
    },
  });

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTaskDescription.trim()) {
      createTaskMutation.mutate({
        meetingId,
        description: newTaskDescription.trim(),
        assignee: newTaskAssignee.trim() || undefined,
        deadline: newTaskDeadline.trim() || undefined,
      });
    }
  };

  const handleUpdateTask = (id: string, updates: Partial<Task>) => {
    updateTaskMutation.mutate({ id, updates });
    // Emit real-time update
    emit('task-update', { meetingId, taskId: id, updates });
  };

  const handleDeleteTask = (id: string) => {
    if (confirm('Are you sure you want to delete this task?')) {
      deleteTaskMutation.mutate(id);
      // Emit real-time delete
      emit('task-delete', { meetingId, taskId: id });
    }
  };

  const handleAudioUpload = async (audioBlob: Blob) => {
    setIsUploading(true);
    try {
      const audioFile = new File([audioBlob], `recording-${Date.now()}.webm`, {
        type: 'audio/webm',
      });
      const result = await transcriptionApi.transcribe(meetingId, audioFile);
      
      // Update meeting with transcript and tasks
      queryClient.invalidateQueries({ queryKey: ['meeting', meetingId] });
      
      // Emit transcript update
      emit('transcript-update', { meetingId, transcript: result.meeting.transcript });
    } catch (error) {
      console.error('Error uploading audio:', error);
      alert('Failed to transcribe audio. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!meeting) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Meeting not found</h2>
          <Button onClick={() => router.push('/dashboard')}>Go to Dashboard</Button>
        </div>
      </div>
    );
  }

  const tasks = meeting.tasks || [];
  const openTasks = tasks.filter((t) => t.status === 'open');
  const inProgressTasks = tasks.filter((t) => t.status === 'in_progress');
  const completedTasks = tasks.filter((t) => t.status === 'completed');

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" onClick={() => router.push('/dashboard')}>
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{meeting.title}</h1>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {new Date(meeting.createdAt).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Transcript Section */}
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Record & Transcribe</CardTitle>
              </CardHeader>
              <CardContent>
                <AudioRecorder
                  onRecordingComplete={handleAudioUpload}
                  meetingId={meetingId}
                />
                {isUploading && (
                  <div className="mt-4 text-sm text-gray-600 dark:text-gray-400">
                    Transcribing audio... This may take a moment.
                  </div>
                )}
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Transcript</CardTitle>
              </CardHeader>
              <CardContent>
                {meeting.transcript ? (
                  <div className="prose dark:prose-invert max-w-none">
                    <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                      {meeting.transcript}
                    </p>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <svg className="mx-auto h-12 w-12 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                    </svg>
                    <p>No transcript available yet</p>
                    <p className="text-sm mt-2">Transcription will appear here once available</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Tasks Section */}
          <div className="lg:col-span-1">
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Action Items</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateTask} className="space-y-3">
                  <div>
                    <input
                      type="text"
                      value={newTaskDescription}
                      onChange={(e) => setNewTaskDescription(e.target.value)}
                      placeholder="Task description"
                      className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                      required
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      value={newTaskAssignee}
                      onChange={(e) => setNewTaskAssignee(e.target.value)}
                      placeholder="Assignee (optional)"
                      className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    />
                  </div>
                  <div>
                    <input
                      type="text"
                      value={newTaskDeadline}
                      onChange={(e) => setNewTaskDeadline(e.target.value)}
                      placeholder="Deadline (optional)"
                      className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    />
                  </div>
                  <Button type="submit" size="sm" className="w-full" isLoading={createTaskMutation.isPending}>
                    Add Task
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Task Lists */}
            <div className="space-y-6">
              {openTasks.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    Open ({openTasks.length})
                  </h3>
                  {openTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onUpdate={handleUpdateTask}
                      onDelete={handleDeleteTask}
                    />
                  ))}
                </div>
              )}

              {inProgressTasks.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 bg-yellow-500 rounded-full"></span>
                    In Progress ({inProgressTasks.length})
                  </h3>
                  {inProgressTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onUpdate={handleUpdateTask}
                      onDelete={handleDeleteTask}
                    />
                  ))}
                </div>
              )}

              {completedTasks.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    Completed ({completedTasks.length})
                  </h3>
                  {completedTasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      onUpdate={handleUpdateTask}
                      onDelete={handleDeleteTask}
                    />
                  ))}
                </div>
              )}

              {tasks.length === 0 && (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <svg className="mx-auto h-8 w-8 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  <p className="text-sm">No action items yet</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
