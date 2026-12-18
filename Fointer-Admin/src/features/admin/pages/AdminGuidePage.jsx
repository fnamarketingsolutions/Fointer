import MarkdownGuide from "../../../shared/components/MarkdownGuide";
import source from "../../../../../docs/ADMIN_GUIDE.md?raw";

export default function AdminGuidePage() {
  return <MarkdownGuide source={source} />;
}
