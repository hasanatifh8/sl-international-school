import MessagePage from "@/components/MessagePage";
import { principal } from "@/lib/site";

export const metadata = { title: "Principal's Message" };

export default function Page() {
  return <MessagePage person={principal} heading="Principal's Message" other={{ href: "/vice-principal-message", label: "Vice Principal's Message" }} />;
}
