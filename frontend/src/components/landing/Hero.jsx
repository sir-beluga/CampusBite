import { Link } from "react-router-dom";
import Container from "../layout/Container";
import Button from "../ui/Button";

export default function Hero() {
  return (
    <section className="border-b border-slate-200 bg-white py-16 sm:py-24">
      <Container className="text-center">
        <span className="inline-block rounded-full bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-700">
          Smart Cafeteria Pre-Ordering
        </span>
        <h1 className="mx-auto mt-4 max-w-2xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          Order canteen food{" "}
          <span className="text-brand-600">without the queue.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base text-slate-600 sm:text-lg">
          Browse the live cafeteria menu, pay with your mock digital wallet, and
          collect your order at your chosen pickup time.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button as={Link} to="/menu" className="px-6 py-3">
            Browse Menu
          </Button>
          <Button as={Link} to="/login" variant="outline" className="px-6 py-3">
            Log in
          </Button>
        </div>
      </Container>
    </section>
  );
}
