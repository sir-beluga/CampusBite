import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";

export default function Forbidden() {
  return (
    <Container className="py-20 text-center">
      <h1 className="text-3xl font-bold text-slate-900">Access Denied</h1>
      <p className="mt-2 text-slate-600">
        You do not have permission to view this page.
      </p>
      <Button as={Link} to="/dashboard" className="mt-6">
        Back to Dashboard
      </Button>
    </Container>
  );
}
