import MarkdownGuide from "../../../../shared/components/MarkdownGuide";
import source from "../../../../../../docs/USER_GUIDE.md?raw";

export default function UserGuide() {
  return <MarkdownGuide source={source} />;
}
