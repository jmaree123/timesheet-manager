import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { Button } from '../components/ui/Button';

export function LoginPage() {
  const [email, setEmail] = useState('ahmed@taqa.ae');
  const [password, setPassword] = useState('demo1234');
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate a brief loading state
    await new Promise((r) => setTimeout(r, 400));
    login(email, password);
    setLoading(false);
    navigate('/time-entry', { replace: true });
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="bg-white rounded-xl shadow-sm border border-border p-8">
          {/* Logo */}
          <div className="flex flex-col items-center mb-8">
            <img
              src={`${import.meta.env.BASE_URL}boronia_consulting_logo.jpg`}
              alt="Boronia Consulting"
              className="h-16 w-auto object-contain mb-4"
            />
            <h1 className="text-xl font-bold text-text-primary">
              Timesheet Manager
            </h1>
            <p className="text-sm text-text-muted mt-1">
              by Boronia Consulting
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-text-secondary mb-1.5"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.ae"
                className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-white
                  focus:outline-none focus:border-coral focus:ring-1 focus:ring-coral/30
                  placeholder:text-text-muted transition-colors"
                required
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-text-secondary mb-1.5"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-3 py-2 text-sm border border-border rounded-lg bg-white
                  focus:outline-none focus:border-coral focus:ring-1 focus:ring-coral/30
                  placeholder:text-text-muted transition-colors"
                required
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              icon={<LogIn className="w-4 h-4" />}
              loading={loading}
              className="w-full"
            >
              Sign In
            </Button>
          </form>

          {/* Demo note */}
          <p className="text-xs text-text-muted text-center mt-6 px-4">
            Demo mode — any credentials will work
          </p>
        </div>
      </div>
    </div>
  );
}
