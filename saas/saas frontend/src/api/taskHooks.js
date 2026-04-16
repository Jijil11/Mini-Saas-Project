import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import API from './apiClient';

export const useTasks = (filters) => useQuery({
  queryKey: ['tasks', filters],
  queryFn: () => API.get('/resources/tasks/', { params: filters }).then(res => res.data)
});

export const useUpdateTask = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (task) => API.patch(`/resources/tasks/${task.id}/`, task),
    onMutate: async (newTask) => {
      await queryClient.cancelQueries(['tasks']);
      const prev = queryClient.getQueryData(['tasks']);
      queryClient.setQueryData(['tasks'], (old) => 
        old.results.map(t => t.id === newTask.id ? { ...t, ...newTask } : t)
      );
      return { prev };
    },
    onError: (err, variables, context) => queryClient.setQueryData(['tasks'], context.prev),
    onSettled: () => queryClient.invalidateQueries(['tasks']),
  });
};