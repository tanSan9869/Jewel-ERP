import { redirect } from "next/navigation";

export default function Home() {
  // In a real app with next-auth, you'd check session here
  // and redirect to login if unauthenticated.
  redirect("/dashboard");
}
