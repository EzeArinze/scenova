import { QueryClient } from '@tanstack/react-query'

export function getContext() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { refetchOnMount: false, refetchOnWindowFocus: false },
    },
  })

  return {
    queryClient,
  }
}
export default function TanstackQueryProvider() {}
