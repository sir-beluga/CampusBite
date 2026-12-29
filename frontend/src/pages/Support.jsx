import { useEffect, useState } from "react";
import Container from "../components/layout/Container";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Alert from "../components/ui/Alert";
import Badge from "../components/ui/Badge";
import { useCart } from "../hooks/useCart";

const COMPLAINTS_KEY = "campusbite_complaints";

const INITIAL_COMPLAINTS = [
  {
    id: "C-0042",
    orderId: "#1010",
    category: "Delay",
    subject: "Order delayed by 20 minutes",
    description: "My order was ready 20 minutes late.",
    status: "In Review",
    filedAt: "2026-10-28",
    messages: [
      { sender: "You", time: "Oct 28, 12:40 PM", text: "Please check what happened." },
      {
        sender: "System Admin",
        time: "Oct 28, 01:15 PM",
        text: "Thanks, we have shared this with the canteen owner. We will update you soon.",
      },
    ],
  },
  {
    id: "C-0037",
    orderId: "#1004",
    category: "Wrong item",
    subject: "Wrong item received",
    description: "Received Veg Fried Rice instead of Chowmein.",
    status: "Resolved",
    filedAt: "2026-10-24",
    messages: [
      { sender: "You", time: "Oct 24, 01:05 PM", text: "Got the wrong meal box." },
      { sender: "System Admin", time: "Oct 24, 01:30 PM", text: "Refunded to your mock wallet." },
    ],
  },
];

const FAQS = [
  {
    q: "How do I pay for my order?",
    a: "Add items to your cart and choose Pay with Wallet. Payment uses the mock wallet — no real money is used.",
  },
  {
    q: "What do the order statuses mean?",
    a: "Pending means awaiting canteen acceptance, Preparing means your food is being cooked, and Ready for Pickup means collect it at the counter.",
  },
  {
    q: "How do I top up my wallet?",
    a: "Open the Wallet page and use +100, +500, +1000, or enter any simulated amount.",
  },
];

const statusTone = {
  Submitted: "warning",
  "In Review": "brand",
  Resolved: "success",
  Withdrawn: "neutral",
};

export default function Support() {
  const { orders } = useCart();
  const [tab, setTab] = useState("help");
  const [complaints, setComplaints] = useState(() => {
    try {
      const raw = localStorage.getItem(COMPLAINTS_KEY);
      return raw ? JSON.parse(raw) : INITIAL_COMPLAINTS;
    } catch {
      return INITIAL_COMPLAINTS;
    }
  });
  const [selectedId, setSelectedId] = useState(complaints[0]?.id || "C-0042");
  const [historyFilter, setHistoryFilter] = useState("All");
  const [faqQuery, setFaqQuery] = useState("");
  const [replyText, setReplyText] = useState("");
  const [notice, setNotice] = useState("");

  const [form, setForm] = useState({
    orderId: orders[0] ? `#${orders[0].id}` : "#1021",
    category: "Food quality",
    subject: "",
    description: "",
  });

  useEffect(() => {
    localStorage.setItem(COMPLAINTS_KEY, JSON.stringify(complaints));
  }, [complaints]);

  const activeComplaint = complaints.find((c) => c.id === selectedId) || complaints[0];

  const filteredFaqs = FAQS.filter(
    (item) =>
      item.q.toLowerCase().includes(faqQuery.toLowerCase()) ||
      item.a.toLowerCase().includes(faqQuery.toLowerCase())
  );

  const filteredHistory =
    historyFilter === "All"
      ? complaints
      : complaints.filter((c) => c.status === historyFilter);

  function handleSubmitComplaint(e) {
    e.preventDefault();
    if (!form.subject.trim() || !form.description.trim()) return;
    const nextNum = 43 + complaints.length;
    const created = {
      id: `C-00${nextNum}`,
      orderId: form.orderId,
      category: form.category,
      subject: form.subject.trim(),
      description: form.description.trim(),
      status: "Submitted",
      filedAt: new Date().toISOString().slice(0, 10),
      messages: [
        { sender: "You", time: "Just now", text: form.description.trim() },
      ],
    };
    setComplaints((prev) => [created, ...prev]);
    setSelectedId(created.id);
    setForm({ ...form, subject: "", description: "" });
    setNotice(`Complaint ${created.id} submitted.`);
    setTab("tracking");
  }

  function handleSendReply(e) {
    e.preventDefault();
    if (!replyText.trim() || !activeComplaint) return;
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === activeComplaint.id
          ? {
              ...c,
              messages: [
                ...c.messages,
                { sender: "You", time: "Just now", text: replyText.trim() },
              ],
            }
          : c
      )
    );
    setReplyText("");
  }

  function handleWithdraw(id) {
    setComplaints((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: "Withdrawn" } : c))
    );
    setNotice(`Complaint ${id} withdrawn.`);
  }

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
        Help & Support
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Browse FAQs, submit a complaint, or track responses from CampusBite support.
      </p>

      {notice && (
        <div className="mt-4">
          <Alert type="success">{notice}</Alert>
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { id: "help", label: "Help & FAQ" },
          { id: "submit", label: "Submit Complaint" },
          { id: "history", label: "Complaint History" },
          { id: "tracking", label: "Complaint Tracking" },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`cursor-pointer rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
              tab === item.id
                ? "bg-brand-600 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "help" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <h2 className="text-lg font-bold text-slate-900">
              Frequently Asked Questions
            </h2>
            <div className="mt-3">
              <Input
                id="faq-search"
                type="search"
                placeholder="Search help topics..."
                value={faqQuery}
                onChange={(e) => setFaqQuery(e.target.value)}
              />
            </div>
            <div className="mt-4 space-y-3">
              {filteredFaqs.map((faq) => (
                <div key={faq.q} className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                  <p className="text-sm font-bold text-slate-900">{faq.q}</p>
                  <p className="mt-1 text-sm text-slate-600">{faq.a}</p>
                </div>
              ))}
            </div>
          </Card>

          <div className="space-y-4">
            <Card>
              <h2 className="text-base font-bold text-slate-900">Contact the Canteen</h2>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Help desk</dt>
                  <dd className="font-semibold text-slate-800">Main Canteen, Counter 2</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Hours</dt>
                  <dd className="font-semibold text-slate-800">8:00 AM - 5:00 PM</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Email</dt>
                  <dd className="font-semibold text-slate-800">support@campusbite.edu</dd>
                </div>
              </dl>
              <Button className="mt-4 w-full" onClick={() => setTab("submit")}>
                Submit a Complaint
              </Button>
            </Card>
          </div>
        </div>
      )}

      {tab === "submit" && (
        <Card className="mt-6 max-w-2xl">
          <h2 className="text-lg font-bold text-slate-900">New Complaint</h2>
          <form onSubmit={handleSubmitComplaint} className="mt-4 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="complaint-order" className="text-sm font-medium text-slate-700">
                Order
              </label>
              <select
                id="complaint-order"
                value={form.orderId}
                onChange={(e) => setForm({ ...form, orderId: e.target.value })}
                className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm"
              >
                {orders.map((o) => (
                  <option key={o.id} value={`#${o.id}`}>
                    #{o.id} — {o.items.map((i) => i.food_name).join(", ")}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="complaint-category" className="text-sm font-medium text-slate-700">
                Category
              </label>
              <select
                id="complaint-category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="min-h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm"
              >
                <option value="Food quality">Food quality</option>
                <option value="Delay">Delay</option>
                <option value="Wrong item">Wrong item</option>
                <option value="Payment">Payment</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <Input
              id="complaint-subject"
              label="Subject"
              placeholder="e.g. Samosas were cold"
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              required
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="complaint-desc" className="text-sm font-medium text-slate-700">
                Description
              </label>
              <textarea
                id="complaint-desc"
                rows={4}
                placeholder="Tell us what went wrong"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                required
                className="rounded-lg border border-slate-300 bg-white p-3 text-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100"
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit">Submit Complaint</Button>
              <Button type="button" variant="outline" onClick={() => setTab("help")}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      {tab === "history" && (
        <Card className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900">Complaint History</h2>
            <div className="flex flex-wrap gap-2">
              {["All", "Submitted", "In Review", "Resolved", "Withdrawn"].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setHistoryFilter(s)}
                  className={`cursor-pointer rounded-lg px-3 py-1 text-xs font-semibold ${
                    historyFilter === s
                      ? "bg-brand-600 text-white"
                      : "border border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="py-2 pr-4">ID</th>
                  <th className="py-2 pr-4">Subject</th>
                  <th className="py-2 pr-4">Order</th>
                  <th className="py-2 pr-4">Category</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredHistory.map((c) => (
                  <tr key={c.id}>
                    <td className="py-2.5 pr-4 font-semibold">{c.id}</td>
                    <td className="py-2.5 pr-4">{c.subject}</td>
                    <td className="py-2.5 pr-4 text-slate-600">{c.orderId}</td>
                    <td className="py-2.5 pr-4 text-slate-600">{c.category}</td>
                    <td className="py-2.5 pr-4">
                      <Badge tone={statusTone[c.status] || "neutral"}>{c.status}</Badge>
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedId(c.id);
                          setTab("tracking");
                        }}
                        className="cursor-pointer text-xs font-semibold text-brand-700 hover:underline"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "tracking" && activeComplaint && (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-slate-500">{activeComplaint.id}</p>
                <h2 className="text-lg font-bold text-slate-900">
                  {activeComplaint.subject}
                </h2>
              </div>
              <Badge tone={statusTone[activeComplaint.status] || "neutral"}>
                {activeComplaint.status}
              </Badge>
            </div>

            <div className="mt-5 space-y-3">
              {activeComplaint.messages.map((m, idx) => (
                <div
                  key={`${m.sender}-${idx}`}
                  className={`rounded-lg p-3 text-sm ${
                    m.sender === "You"
                      ? "bg-slate-100 text-slate-800"
                      : "border border-brand-200 bg-brand-50 text-slate-800"
                  }`}
                >
                  <p className="text-xs font-bold text-slate-600">
                    {m.sender} · {m.time}
                  </p>
                  <p className="mt-1">{m.text}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendReply} className="mt-4 flex gap-2">
              <input
                type="text"
                placeholder="Write a reply..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                className="min-h-10 flex-1 rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-brand-600"
              />
              <Button type="submit">Send</Button>
            </form>
          </Card>

          <Card>
            <h3 className="text-base font-bold text-slate-900">Complaint Details</h3>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-500">Complaint ID</dt>
                <dd className="font-semibold">{activeComplaint.id}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Order</dt>
                <dd className="font-semibold">{activeComplaint.orderId}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Category</dt>
                <dd className="font-semibold">{activeComplaint.category}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Filed</dt>
                <dd className="font-semibold">{activeComplaint.filedAt}</dd>
              </div>
            </dl>
            {activeComplaint.status !== "Resolved" &&
              activeComplaint.status !== "Withdrawn" && (
                <Button
                  variant="outline"
                  className="mt-5 w-full"
                  onClick={() => handleWithdraw(activeComplaint.id)}
                >
                  Withdraw Complaint
                </Button>
              )}
          </Card>
        </div>
      )}
    </Container>
  );
}
