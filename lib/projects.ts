export const PROJECTS_STORAGE_KEY = "groundedlistings.projects.v1";

export type ProductIntake = {
  productTitle: string;
  supplierUrl: string;
  supplierDescription: string;
  productSpecifications: string;
  sellerNotes: string;
};

export type Project = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  intake: ProductIntake;
};

export function createEmptyIntake(productTitle = ""): ProductIntake {
  return {
    productTitle,
    supplierUrl: "",
    supplierDescription: "",
    productSpecifications: "",
    sellerNotes: "",
  };
}

export function readProjects(): Project[] {
  if (typeof window === "undefined") {
    return [];
  }

  const storedProjects = window.localStorage.getItem(PROJECTS_STORAGE_KEY);

  if (!storedProjects) {
    return [];
  }

  try {
    const projects = JSON.parse(storedProjects);
    return Array.isArray(projects) ? projects : [];
  } catch {
    return [];
  }
}

export function saveProject(project: Project): void {
  const projects = readProjects();
  const nextProjects = [
    project,
    ...projects.filter((existingProject) => existingProject.id !== project.id),
  ];

  window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(nextProjects));
}
