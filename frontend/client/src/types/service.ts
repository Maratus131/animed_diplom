export type ServiceCatalogDto = {
    id: number;
    name: string;
    description: string | null;
    price: number;
    duration_minutes: number;
    doctor_ids: string[];
}

export type ServiceCatalogFormData = {
    name: string;
    description: string;
    price: number;
    duration_minutes: number;
    doctor_ids: string[];
}
