import Container from "../layout/Container";
import FeatureCard from "./FeatureCard";

const steps = [
  {
    step: "1. Browse",
    title: "Explore the Menu",
    description:
      "Search snacks, meals, and drinks with real-time prices and availability before break time.",
  },
  {
    step: "2. Pay",
    title: "Mock Wallet Checkout",
    description:
      "Select your preferred pickup slot and confirm your pre-order using the simulated campus wallet.",
  },
  {
    step: "3. Track",
    title: "Live Order Status",
    description:
      "Follow preparation progress from Pending to Ready for Pickup so you never wait in line.",
  },
];

const roles = [
  {
    step: "Students",
    title: "Pre-order in seconds",
    description: "View menus, manage your cart, top up your mock wallet, and track active orders.",
  },
  {
    step: "Canteen Owners",
    title: "Manage menu & availability",
    description: "Add food items, update prices, and toggle item availability with one click.",
  },
  {
    step: "System Admins",
    title: "Monitor the cafeteria",
    description: "Oversee users, canteen owners, daily orders, and system-wide activity.",
  },
];

export default function Features() {
  return (
    <>
      <section id="how" className="py-14 sm:py-16">
        <Container>
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              How CampusBite works
            </h2>
            <p className="mt-2 text-slate-600">
              Three simple steps to skip the lunch rush.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            {steps.map((item) => (
              <FeatureCard key={item.step} {...item} />
            ))}
          </div>
        </Container>
      </section>

      <section id="features" className="border-t border-slate-200 bg-white py-14 sm:py-16">
        <Container>
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Built for the whole campus
            </h2>
            <p className="mt-2 text-slate-600">
              Dedicated workflows for students, canteen owners, and admins.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            {roles.map((item) => (
              <FeatureCard key={item.step} {...item} />
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
