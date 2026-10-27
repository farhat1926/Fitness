import { Loader2Icon } from 'lucide-react'
import React from 'react'

const Loading = () => {
  return (
    <div className="flex h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
      <Loader2Icon className="animate-spin text-gray-900 dark:text-white" size={48} />
    </div>
  )
}

export default Loading
