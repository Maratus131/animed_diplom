export type PetDtoResponse = {
    id: string;
    petName: string;
    birthday: string;
    sterilized: boolean;
    weight: number;
    breedName: string | null;
    ownerId: string;
    avatarUrl: string | null;
    photosUrl: string[];
    gender: string;
    speciesId: number;
    breedId: number | null;
    chipped: boolean;
}

export type PetApiDtoResponse = {
    avatar_url: string | null;
    birthday: string;
    breed_id: number | null;
    breed_name: string | null;
    gender: string;
    id: string;
    owner_id: string;
    pet_name: string;
    photos_url: string[] | null;
    species_id: number;
    sterilized: boolean;
    weight: number;
    chipped: boolean;
}

export type UpdatePetApiDtoRequest = {
    pet_name: string;
    birthday: string;
    sterilized: boolean;
    weight: number;
    chipped: boolean;
    
}

export type AddPetFormData = {
    petName: string;
    birthday: string;
    sterilized: boolean;
    weight: number;
    breed: string;
    species: string;
    gender: string;
    avatar: File | null;
    features: string;
    chipped: boolean;
}

export type SpeciesOption = {
    id: number;
    name: string;
}

export type BreedOption = {
    id: number;
    name: string;
}

export type DiaryNoteDto = {
    date: string; // LocalDate as string
    note: string;
}

export type AddDiaryNoteFormData = {
    note: string;
    date: string;
}
