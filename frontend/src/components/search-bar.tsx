'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { searchApi } from '@/lib/api';
import { useQuery } from '@tanstack/react-query';

interface SearchBarProps {
  onResults?: (results: { meetings: any[]; tasks: any[] }) => void;
}

export function SearchBar({ onResults }: SearchBarProps) {
  const { data: session } = useSession();
  const [query, setQuery] = useState('');
  const [searchType, setSearchType] = useState<'all' | 'meetings' | 'tasks'>('all');
  const [statusFilter, setStatusFilter] = useState<string>('');

  const { data: results, isLoading } = useQuery({
    queryKey: ['search', query, searchType, statusFilter, session?.user?.id],
    queryFn: () => searchApi.search(query, session?.user?.id, searchType, statusFilter || undefined),
    enabled: query.length > 2,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (results && onResults) {
      onResults(results);
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search meetings and tasks..."
          className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
        />
        <select
          value={searchType}
          onChange={(e) => setSearchType(e.target.value as any)}
          className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
        >
          <option value="all">All</option>
          <option value="meetings">Meetings</option>
          <option value="tasks">Tasks</option>
        </select>
        {searchType === 'tasks' && (
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          >
            <option value="">All Status</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        )}
      </form>

      {isLoading && query.length > 2 && (
        <div className="text-sm text-gray-600 dark:text-gray-400">Searching...</div>
      )}

      {results && query.length > 2 && (
        <div className="text-sm text-gray-600 dark:text-gray-400">
          Found {results.meetings.length} meetings and {results.tasks.length} tasks
        </div>
      )}
    </div>
  );
}

