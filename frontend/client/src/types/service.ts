export type ServiceCatalogDto = {
    id: number;
    name: string;
    description: string | null;
    price: number;
    doctor_ids: string[];
}

export type ServiceCatalogFormData = {
    name: string;
    description: string;
    price: number;
    doctor_ids: string[];
}
