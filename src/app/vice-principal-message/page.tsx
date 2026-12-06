import MessagePage from "@/components/MessagePage";
import { vicePrincipal } from "@/lib/site";

export const metadata = { title: "Vice Principal's Message" };

export default function Page() {
  return <MessagePage person={vicePrincipal} heading="Vice Principal's Message" other={{ href: "/director-message", label: "Director's Message" }} />;
}
