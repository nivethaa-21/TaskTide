package com.example.demo.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.model.Team;
import com.example.demo.repository.TeamRepository;

@Service
public class TeamService {

    @Autowired
    private TeamRepository repository;

    public List<Team> getAllTeams() {
        return repository.findAll();
    }

    public Team getTeamById(Long id) {
        return repository.findById(id).orElse(null);
    }

    public Team createTeam(Team team) {
        return repository.save(team);
    }

    public Team updateTeam(Long id, Team team) {

        Team existing = repository.findById(id).orElse(null);

        if (existing == null) {
            return null;
        }

        existing.setName(team.getName());
        existing.setDescription(team.getDescription());

        return repository.save(existing);
    }

    public void deleteTeam(Long id) {
        repository.deleteById(id);
    }
}