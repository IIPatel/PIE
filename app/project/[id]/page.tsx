import Link from "next/link";
import { ProductIntakeForm } from "@/components/ProductIntakeForm";

type ProjectPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { id } = await params;

  return (
    <main className="shell workspace-shell">
      <Link className="text-link" href="/new">
        Create another project
      </Link>
      <ProductIntakeForm projectId={id} />
    </main>
  );
}
