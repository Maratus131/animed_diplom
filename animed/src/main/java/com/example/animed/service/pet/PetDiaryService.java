package com.example.animed.service.pet;

import com.example.animed.dto.AddDiaryNoteRequest;
import com.example.animed.dto.DiaryNoteDto;
import com.example.animed.entity.DiaryEntry;
import com.example.animed.entity.Pet;
import com.example.animed.exception.PetNotFoundException;
import com.example.animed.repository.DiaryEntryRepository;
import com.example.animed.repository.PetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PetDiaryService {
    private final DiaryEntryRepository diaryEntryRepository;
    private final PetRepository petRepository;

    public void addDiaryNote(UUID petId, AddDiaryNoteRequest request) {
        DiaryEntry diaryEntry = new DiaryEntry();
        diaryEntry.setContent(request.getNote());
        diaryEntry.setDate(request.getDate());
        Pet pet = petRepository.findById(petId).orElseThrow(() -> new PetNotFoundException(petId));
        diaryEntry.setPet(pet);
        diaryEntryRepository.save(diaryEntry);
    }

    public List<DiaryNoteDto> getAllDiaryNoteByPetId(UUID petId) {
        return diaryEntryRepository.findAllByPetId(petId)
                .stream()
                .map(n -> new DiaryNoteDto(n.getDate(),n.getContent()))
                .toList();
    }
}
