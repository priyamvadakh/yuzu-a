import { useNavigate } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'

export default function SkipButton() {
  const navigate = useNavigate()
  return (
    <button
      onClick={() => navigate('/app')}
      className="inline-flex items-center gap-1 text-sm font-medium text-brand-text-secondary hover:text-brand-text px-3 py-2 rounded-full hover:bg-brand-hover transition-colors"
    >
      Skip
      <ChevronRight className="w-4 h-4" />
    </button>
  )
}
