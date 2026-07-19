export const PROJECTS_STORAGE_KEY = "groundedlistings.projects.v1";

export type UploadedSupplierImage = {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  dataUrl: string;
  createdAt: string;
};

export type ProductIntake = {
  productTitle: string;
  supplierName: string;
  supplierUrl: string;
  supplierInformation: string;
  sellerNotes: string;
  supplierImages: UploadedSupplierImage[];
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
    supplierName: "",
    supplierUrl: "",
    supplierInformation: "",
    sellerNotes: "",
    supplierImages: [],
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

export function readProject(projectId: string): Project | undefined {
  return readProjects().find((project) => project.id === projectId);
}

export function saveProject(project: Project): void {
  const projects = readProjects();
  const nextProjects = [
    project,
    ...projects.filter((existingProject) => existingProject.id !== project.id),
  ];

  window.localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(nextProjects));
}

export function getProjectStatus(project: Project): "Draft" | "Intake in progress" {
  const intake = project.intake;
  const hasSupplierInput = Boolean(
    intake.productTitle.trim() ||
      intake.supplierName.trim() ||
      intake.supplierUrl.trim() ||
      intake.supplierInformation.trim() ||
      intake.sellerNotes.trim() ||
      intake.supplierImages.length > 0,
  );

  return hasSupplierInput ? "Intake in progress" : "Draft";
}
