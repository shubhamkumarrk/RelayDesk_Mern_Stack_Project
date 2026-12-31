import { Inbox } from "lucide-react";
export default function EmptyState({ title = "Nothing here yet", description = "When something is available, it will show up here." }) {
  return <div className="empty-state"><div className="empty-icon"><Inbox size={24}/></div><h3>{title}</h3><p>{description}</p></div>;
}
