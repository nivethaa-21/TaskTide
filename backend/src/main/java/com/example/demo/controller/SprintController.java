package com.example.demo.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.example.demo.model.Sprint;
import com.example.demo.service.SprintService;

@RestController
@RequestMapping("/api/sprints")
@CrossOrigin(origins = "*")
public class SprintController {

    @Autowired
    private SprintService service;

    @GetMapping
    public List<Sprint> getAllSprints() {
        return service.getAllSprints();
    }

    @GetMapping("/{id}")
    public Sprint getSprintById(@PathVariable Long id) {
        return service.getSprintById(id);
    }

    @PostMapping
    public Sprint createSprint(@RequestBody Sprint sprint) {
        return service.createSprint(sprint);
    }

    @PutMapping("/{id}")
    public Sprint updateSprint(@PathVariable Long id,
                               @RequestBody Sprint sprint) {
        return service.updateSprint(id, sprint);
    }

    @DeleteMapping("/{id}")
    public void deleteSprint(@PathVariable Long id) {
        service.deleteSprint(id);
    }
}