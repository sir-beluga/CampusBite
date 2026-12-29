import { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Alert from "../components/ui/Alert";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    setSent(true);
  }

  return (
    <AuthCard
      title="Forgot password?"
      subtitle="Enter your email and we will send you a link to reset your password."
      footer={
        <Link to="/login" className="font-semibold text-brand-700 hover:underline">
          ← Back to log in
        </Link>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {sent && (
          <Alert type="success">
            Reset link sent to {email.trim()} (demo simulation).
          </Alert>
        )}
        <Input
          id="reset-email"
          name="email"
          type="email"
          label="Email"
          placeholder="name@student.edu"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={error}
        />
        <Button type="submit" className="w-full">
          Send reset link
        </Button>
      </form>
    </AuthCard>
  );
}
