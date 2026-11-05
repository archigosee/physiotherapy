import { useState } from "react";
import { LogIn, UserRound } from "lucide-react";
import { DEMO_PASSWORD, login, register } from "../../firebase/auth";
import { isDemoMode } from "../../firebase/config";
import { DEMO_ACCOUNTS } from "../../demo/demoStore";
import { useToast } from "../../hooks/useToast";

interface LoginFormProps {
  onLoggedIn: () => void;
}

export default function LoginForm({ onLoggedIn }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  const demoLogin = async (demoEmail: string) => {
    setError("");
    try {
      await login(demoEmail, DEMO_PASSWORD);
      onLoggedIn();
      showToast(`Signed in as ${demoEmail}`, "success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Demo login failed.");
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isSignup) {
        await register(email, password);
      } else {
        await login(email, password);
      }
      onLoggedIn();
      showToast(isSignup ? "Account created successfully." : "Logged in successfully.", "success");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Authentication failed.";
      setError(message);
      showToast("Authentication failed. Check your credentials.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto mt-12 max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-2 text-slate-700">
        <UserRound className="size-5" />
        <h1 className="text-xl font-semibold">Clinic Login</h1>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          placeholder="Email"
          required
        />
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          placeholder="Password"
          required
        />
        {error ? <p className="text-sm text-rose-600">{error}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          <LogIn className="size-4" />
          {loading ? "Please wait..." : isSignup ? "Create Account" : "Login"}
        </button>
      </form>
      <button
        type="button"
        onClick={() => setIsSignup((value) => !value)}
        className="mt-4 text-sm text-blue-700 hover:underline"
      >
        {isSignup ? "Already have an account? Login" : "Need an account? Register"}
      </button>
      {isDemoMode ? (
        <div className="mt-5 rounded-xl border border-amber-300 bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-900">Demo mode: try a role</p>
          <p className="mt-1 text-xs text-amber-800">
            Fictional patients, data saved in this browser only. Password for all demo accounts: {DEMO_PASSWORD}
          </p>
          <div className="mt-3 grid gap-2">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                key={account.email}
                type="button"
                onClick={() => void demoLogin(account.email)}
                className="flex items-center justify-between rounded-lg border border-amber-300 bg-white px-3 py-2 text-left text-sm text-slate-700 hover:bg-amber-100"
              >
                <span className="font-medium capitalize">{account.role}</span>
                <span className="text-xs text-slate-500">{account.email}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
