'use client';

import Link from 'next/link';
import { Meeting } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

interface MeetingCardProps {
  meeting: Meeting;
}

export function MeetingCard({ meeting }: MeetingCardProps) {
  const taskCount = meeting.tasks?.length || 0;
  const completedTasks = meeting.tasks?.filter((t) => t.status === 'completed').length || 0;
  const date = new Date(meeting.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <Link href={`/meetings/${meeting.id}`}>
      <Card hover className="h-full">
        <CardHeader>
          <CardTitle className="line-clamp-2">{meeting.title}</CardTitle>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{date}</p>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1">
              <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <span className="text-gray-600 dark:text-gray-400">
                {completedTasks}/{taskCount} tasks
              </span>
            </div>
            {meeting.transcript && (
              <div className="flex items-center gap-1">
                <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-gray-600 dark:text-gray-400">Transcribed</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
