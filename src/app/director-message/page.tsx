import MessagePage from "@/components/MessagePage";
import { director } from "@/lib/site";

export const metadata = { title: "Director's Message" };

export default function Page() {
  return <MessagePage person={director} heading="Director's Message" other={{ href: "/principal-message", label: "Principal's Message" }} />;
}
