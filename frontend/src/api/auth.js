const STORAGE_KEY = "campusbite_auth_user";

const DEMO_USERS = {
  student: {
    id: 1,
    name: "Anisha Shrestha",
    email: "anisha@student.edu",
    role: "student",
    studentId: "250455",
    created_at: "2026-09-06T00:00:00.000Z",
  },
  owner: {
    id: 2,
    name: "Main Canteen Owner",
    email: "owner@campusbite.edu",
    role: "owner",
    canteenName: "Main Canteen",
    created_at: "2026-09-06T00:00:00.000Z",
  },
  admin: {
    id: 3,
    name: "System Admin",
    email: "admin@campusbite.edu",
    role: "admin",
    created_at: "2026-09-06T00:00:00.000Z",
  },
};

export async function getCurrentUser() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return { user: null };
  try {
    return { user: JSON.parse(raw) };
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return { user: null };
  }
}

export async function loginUser({ email, role = "student" }) {
  const base = DEMO_USERS[role] || DEMO_USERS.student;
  const user = {
    ...base,
    email: email || base.email,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  return { user };
}

export async function registerUser({ name, email, studentId }) {
  const user = {
    id: Date.now(),
    name,
    email,
    studentId: studentId || "250000",
    role: "student",
    created_at: new Date().toISOString(),
  };
  localStorage.setItem("campusbite_registered_user", JSON.stringify(user));
  return { user };
}

export async function logoutUser() {
  localStorage.removeItem(STORAGE_KEY);
}
