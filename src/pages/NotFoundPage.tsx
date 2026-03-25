import { useNavigate } from 'react-router-dom';
import { FileQuestion } from 'lucide-react';
import { Button } from '../components/ui/Button';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center py-24 px-6">
      <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center text-text-muted mb-6">
        <FileQuestion className="w-8 h-8" />
      </div>
      <h1 className="text-2xl font-bold text-text-primary mb-2">
        Page Not Found
      </h1>
      <p className="text-sm text-text-muted mb-6 text-center max-w-sm">
        The page you are looking for does not exist or you do not have
        permission to access it.
      </p>
      <Button
        variant="primary"
        onClick={() => navigate('/time-entry', { replace: true })}
      >
        Go to Time Entry
      </Button>
    </div>
  );
}
