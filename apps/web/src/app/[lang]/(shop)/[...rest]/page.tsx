import { notFound } from "next/navigation";

/** Any address the shop does not know ends here, so the answer is in the right language. */
export default function UnknownPage() {
  notFound();
}
