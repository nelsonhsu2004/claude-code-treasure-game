import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/context/AuthContext';

interface SignInValues {
  username: string;
  password: string;
}

interface SignUpValues {
  username: string;
  email: string;
  password: string;
}

function PasswordHint() {
  return (
    <p className="text-xs text-amber-600 mt-1">
      Must be at least 6 characters.
    </p>
  );
}

export function AuthModal() {
  const { isAuthenticated, login, register, playAsGuest } = useAuth();
  const [tab, setTab] = useState<'signin' | 'signup'>('signup');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const signInForm = useForm<SignInValues>();
  const signUpForm = useForm<SignUpValues>();

  if (isAuthenticated) return null;

  async function onSignIn(values: SignInValues) {
    setError('');
    setLoading(true);
    try {
      await login(values.username, values.password);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  async function onSignUp(values: SignUpValues) {
    setError('');
    setLoading(true);
    try {
      await register(values.username, values.email, values.password);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  function handleTabChange(value: string) {
    setTab(value as 'signin' | 'signup');
    setError('');
  }

  return (
    <Dialog open>
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="text-2xl text-center text-amber-900">
            🏴‍☠️ Treasure Hunt
          </DialogTitle>
        </DialogHeader>

        <Tabs value={tab} onValueChange={handleTabChange}>
          <TabsList className="w-full mb-4">
            <TabsTrigger value="signin" className="flex-1">Sign In</TabsTrigger>
            <TabsTrigger value="signup" className="flex-1">Sign Up</TabsTrigger>
          </TabsList>

          {/* Sign In */}
          <TabsContent value="signin">
            <form onSubmit={signInForm.handleSubmit(onSignIn)} className="space-y-4">
              <div className="space-y-1">
                <Label htmlFor="signin-username">Username</Label>
                <Input
                  id="signin-username"
                  type="text"
                  placeholder="your_username"
                  {...signInForm.register('username', { required: 'Username is required' })}
                />
                {signInForm.formState.errors.username && (
                  <p className="text-xs text-red-500">{signInForm.formState.errors.username.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <Label htmlFor="signin-password">Password</Label>
                <Input
                  id="signin-password"
                  type="password"
                  placeholder="••••••••"
                  {...signInForm.register('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Minimum 6 characters' },
                  })}
                />
                {signInForm.formState.errors.password && (
                  <p className="text-xs text-red-500">{signInForm.formState.errors.password.message}</p>
                )}
              </div>

              {error && <p className="text-sm text-red-500 text-center">{error}</p>}

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white"
              >
                {loading ? 'Please wait…' : 'Sign In'}
              </Button>
            </form>
          </TabsContent>

          {/* Sign Up */}
          <TabsContent value="signup">
            <form onSubmit={signUpForm.handleSubmit(onSignUp)} className="space-y-4">
              <div className="space-y-1">
                <Label htmlFor="signup-username">Username</Label>
                <Input
                  id="signup-username"
                  type="text"
                  placeholder="your_username"
                  {...signUpForm.register('username', {
                    required: 'Username is required',
                    minLength: { value: 3, message: 'Minimum 3 characters' },
                    pattern: { value: /^[a-zA-Z0-9_]+$/, message: 'Letters, numbers, and underscores only' },
                  })}
                />
                {signUpForm.formState.errors.username ? (
                  <p className="text-xs text-red-500">{signUpForm.formState.errors.username.message}</p>
                ) : (
                  <p className="text-xs text-amber-600 mt-1">Letters, numbers, and underscores only.</p>
                )}
              </div>

              <div className="space-y-1">
                <Label htmlFor="signup-email">Email</Label>
                <Input
                  id="signup-email"
                  type="email"
                  placeholder="you@example.com"
                  {...signUpForm.register('email', { required: 'Email is required' })}
                />
                {signUpForm.formState.errors.email && (
                  <p className="text-xs text-red-500">{signUpForm.formState.errors.email.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <Label htmlFor="signup-password">Password</Label>
                <Input
                  id="signup-password"
                  type="password"
                  placeholder="••••••••"
                  {...signUpForm.register('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Minimum 6 characters' },
                  })}
                />
                {signUpForm.formState.errors.password ? (
                  <p className="text-xs text-red-500">{signUpForm.formState.errors.password.message}</p>
                ) : (
                  <PasswordHint />
                )}
              </div>

              {error && <p className="text-sm text-red-500 text-center">{error}</p>}

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-amber-600 hover:bg-amber-700 text-white"
              >
                {loading ? 'Please wait…' : 'Create Account'}
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        <div className="relative my-2">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-amber-200" />
          </div>
          <div className="relative flex justify-center text-xs text-amber-600 bg-white px-2">or</div>
        </div>

        <Button
          variant="outline"
          className="w-full border-amber-300 text-amber-700 hover:bg-amber-50"
          onClick={playAsGuest}
        >
          Play as Guest
        </Button>
      </DialogContent>
    </Dialog>
  );
}
