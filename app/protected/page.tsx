import { redirect } from "next/navigation";

// Old starter page: send people home
export default function ProtectedPage() {
  redirect("/");
}
