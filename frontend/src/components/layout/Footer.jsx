import Container from "./Container";

export default function Footer() {
  return (
    <footer id="contact" className="border-t border-slate-200 bg-white py-8">
      <Container className="flex flex-col items-center justify-between gap-4 text-sm text-slate-500 sm:flex-row">
        <p className="font-semibold text-slate-700">
          CampusBite — Smart Cafeteria Pre-Ordering System
        </p>
        <p>Prototype only — mock wallet payments and prep times are simulated.</p>
      </Container>
    </footer>
  );
}
