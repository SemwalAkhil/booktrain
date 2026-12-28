export interface DemoUser {
  id: string;
  name: string;
  email: string;
  mobile: string;
  roleLabel: string;
  loggedInAt: string;
}

export const SAMPLE_DEMO_USER_PROFILE: Omit<DemoUser, "loggedInAt"> = {
  id: "DEMO-USR-1042",
  name: "Aarav Sharma",
  email: "aarav.demo@railbook.example",
  mobile: "9000012345",
  roleLabel: "Demo User (Simulated)",
};
