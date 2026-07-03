package com.example.demo.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.model.Sprint;
import com.example.demo.repository.SprintRepository;

@Service
public class SprintService {

    @Autowired
    private SprintRepository repository;

    public List<Sprint> getAllSprints() {
        return repository.findAll();
    }

    public Sprint getSprintById(Long id) {
        return repository.findById(id).orElse(null);
    }

    public Sprint createSprint(Sprint sprint) {
        return repository.save(sprint);
    }

    public Sprint updateSprint(Long id, Sprint sprint) {

        Sprint existing = repository.findById(id).orElse(null);

        if (existing == null) {
            return null;
        }

        existing.setName(sprint.getName());
        existing.setStartDate(sprint.getStartDate());
        existing.setEndDate(sprint.getEndDate());
        existing.setProject(sprint.getProject());

        return repository.save(existing);
    }

    public void deleteSprint(Long id) {
        repository.deleteById(id);
    }
}